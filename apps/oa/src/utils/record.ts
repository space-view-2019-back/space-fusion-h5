//必须引入的核心
import Recorder from 'recorder-core'
//引入mp3格式支持文件；如果需要多个格式支持，把这些格式的编码引擎js文件放到后面统统引入进来即可
import 'recorder-core/src/engine/mp3'
import 'recorder-core/src/engine/mp3-engine'
//录制wav格式的用这一句就行
import 'recorder-core/src/engine/wav'

import { ElMessage } from 'element-plus'

import { getToken } from '@monorepo/auth'

import { useRecordingStore } from '@/store/modules/recording'

interface RecordResponse {
  status?: string
  data?: any
  loading?: boolean
  err?: any
}

const record: any = {
  RecordApp: null,
  recBlob: null,
  /**麦克风授权 */
  getPermission: (fn: ((response: RecordResponse) => void) | null) => {
    const newRec = Recorder({
      type: 'wav',
      bitRate: 16,
      sampleRate: 16000, //阿里采样率16000
      // 明显降低bufferSize以减少每次处理的数据量
      // bufferSize: 2048, // 降低到2048，减小每次处理的数据包大小
      // 启用配置，禁用回声消除，避免音质下降
      // audioTrackSet: {
      //   echoCancellation: false, // 禁用回声消除
      //   noiseSuppression: true, // 保留噪声抑制
      //   autoGainControl: true, // 保留自动增益
      // },
      // 增加处理频率，分批次传输数据
      onProcess: function (
        buffers: any,
        powerLevel: any,
        duration: any,
        bufferSampleRate: any
      ) {
        // 获取录音store
        const recordingStore = useRecordingStore()
        // 实时发送音频数据到WebSocket
        if (
          recordingStore.webSocket &&
          recordingStore.webSocket.readyState === WebSocket.OPEN
        ) {
          try {
            // 检查WebSocket是否真的连接并且可以发送数据
            if (recordingStore.webSocket.bufferedAmount > 512 * 1024) {
              // 降低阈值
              console.warn(
                `WebSocket缓冲区积压过多: ${recordingStore.webSocket.bufferedAmount}字节，等待发送...`
              )
              return // 跳过此次发送，避免缓冲区溢出
            }

            // 获取最新的音频数据
            const lastBuffer = buffers[buffers.length - 1]

            // 打印当前数据的详细信息，帮助调试
            console.log(
              `当前音频数据大小: ${lastBuffer.byteLength}字节, 类型: ${lastBuffer.constructor.name}`
            )

            // 直接发送音频数据，不再进行分片处理
            if (lastBuffer instanceof ArrayBuffer) {
              recordingStore.webSocket.send(lastBuffer)
            } else if (lastBuffer.buffer instanceof ArrayBuffer) {
              recordingStore.webSocket.send(lastBuffer.buffer)
            } else {
              console.error('无法发送未知类型的音频数据')
            }
          } catch (error) {
            console.error('发送音频数据到WebSocket失败:', error)
          }
        }
      },
    })

    //打开录音，获得权限
    newRec.open(
      () => {
        record.RecordApp = newRec
        if (fn) fn({ status: 'success', data: '开启成功' })
      },
      (msg: any, isUserNotAllow: boolean) => {
        //用户拒绝了录音权限，或者浏览器不支持录音
        if (fn) fn({ status: 'fail', data: msg })
        console.log(
          (isUserNotAllow ? 'UserNotAllow，' : '') + '无法录音:' + msg
        )
      }
    )
  },
  /**建立WebSocket连接 */
  connectWebSocket: () => {
    return new Promise<boolean>((resolve, reject) => {
      try {
        // 获取录音store
        const recordingStore = useRecordingStore()

        // 设置连接状态为正在连接
        recordingStore.setConnectionStatus(true, false, null)

        // 关闭之前的连接
        if (recordingStore.webSocket) {
          recordingStore.webSocket.close()
          recordingStore.setWebSocket(null)
        }

        // 获取token
        const token = getToken()!
        // 创建WebSocket连接，并传递token作为auth参数
        const wsUrl = `ws://${import.meta.env.VITE_APP_WEBSOCKET_URL}/socket/office-audio?auth=${encodeURIComponent(token)}`
        console.log('正在连接WebSocket:', wsUrl)
        const ws = new WebSocket(wsUrl)

        // 设置WebSocket的二进制类型为arraybuffer，确保数据正确传输
        ws.binaryType = 'arraybuffer'

        // 设置连接超时
        const connectTimeout = setTimeout(() => {
          if (!recordingStore.isConnected) {
            const errorMsg = 'WebSocket连接超时'
            console.error(errorMsg)
            recordingStore.setConnectionStatus(false, false, errorMsg)
            if (ws.readyState === WebSocket.CONNECTING) {
              ws.close()
            }
            // 连接超时同样需要关闭麦克风
            if (record.RecordApp) {
              record.RecordApp.close()
              record.RecordApp = null
              console.log('连接超时，已关闭麦克风')
            }
            reject(new Error(errorMsg))
          }
        }, 5000) // 5秒超时

        // 心跳检测
        let heartbeatInterval: number | null = null
        const startHeartbeat = () => {
          // 每30秒发送一次心跳
          heartbeatInterval = window.setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
              try {
                // 发送心跳消息
                ws.send(
                  JSON.stringify({ type: 'heartbeat', timestamp: Date.now() })
                )
                console.log('已发送心跳消息')
              } catch (error) {
                console.error('发送心跳消息失败:', error)
              }
            }
          }, 30000)
        }

        // 清除心跳
        const clearHeartbeat = () => {
          if (heartbeatInterval) {
            clearInterval(heartbeatInterval)
            heartbeatInterval = null
          }
        }

        ws.onopen = () => {
          console.log('WebSocket连接已建立')
          clearTimeout(connectTimeout)
          recordingStore.setConnectionStatus(false, true, null)
          // 保存WebSocket实例到store
          recordingStore.setWebSocket(ws)

          // 开始心跳检测
          startHeartbeat()

          // 发送初始化消息以验证连接
          try {
            // 根据服务器要求的消息格式发送初始化消息
            // 这里使用一个普通的JSON对象，可能需要根据服务器要求调整
            ws.send(
              JSON.stringify({
                type: 'init',
                userId: recordingStore.userId || 'anonymous',
                meetingId: recordingStore.meetingId || '',
                timestamp: Date.now(),
                format: 'wav',
                sampleRate: 16000,
                bitRate: 16,
                channels: 1,
              })
            )
            console.log('已发送初始化消息')
          } catch (error) {
            console.error('发送初始化消息失败:', error)
          }
          resolve(true)
        }

        ws.onerror = (error: any) => {
          const errorMsg = 'WebSocket连接错误'
          console.error(errorMsg, error)
          clearTimeout(connectTimeout)
          clearHeartbeat()
          recordingStore.setConnectionStatus(false, false, errorMsg)
          // WebSocket错误时关闭麦克风
          if (record.RecordApp) {
            record.RecordApp.close()
            record.RecordApp = null
            console.log('WebSocket连接错误，已关闭麦克风')
          }
          reject(new Error(errorMsg))
        }

        ws.onclose = (event) => {
          console.log(
            'WebSocket连接已关闭',
            `关闭代码: ${event.code}`,
            `关闭原因: ${event.reason || '未提供'}`
          )
          clearTimeout(connectTimeout)
          clearHeartbeat()
          recordingStore.setWebSocket(null)
          // 检查是否是在录音过程中意外关闭，如果是则释放麦克风资源
          if (record.RecordApp && recordingStore.isConnected) {
            record.RecordApp.close()
            record.RecordApp = null
            console.log('WebSocket连接意外关闭，已关闭麦克风')
          }
        }

        // 接收WebSocket消息
        ws.onmessage = (event: MessageEvent) => {
          try {
            console.log('收到WebSocket消息:', event.data)
            // 尝试解析消息
            let message
            if (typeof event.data === 'string') {
              message = JSON.parse(event.data)
            } else {
              // 如果是二进制数据，可能需要其他处理
              console.log('收到二进制数据，长度:', event.data.byteLength)
              return
            }

            // 处理心跳响应
            if (message.type === 'heartbeat') {
              console.log('收到心跳响应')
              return
            }

            // 将消息添加到store中
            recordingStore.addRecordingText(message)
          } catch (error) {
            console.error('解析WebSocket消息出错:', error)
          }
        }
      } catch (error) {
        const errorMsg = '建立WebSocket连接失败'
        console.error(errorMsg, error)
        const recordingStore = useRecordingStore()
        recordingStore.setConnectionStatus(false, false, errorMsg)
        // 连接过程异常时也需要关闭麦克风
        if (record.RecordApp) {
          record.RecordApp.close()
          record.RecordApp = null
          console.log('建立连接失败，已关闭麦克风')
        }
        reject(error)
      }
    })
  },
  /**关闭WebSocket连接 */
  closeWebSocket: () => {
    const recordingStore = useRecordingStore()
    if (recordingStore.webSocket) {
      try {
        // 先发送关闭信号
        if (recordingStore.webSocket.readyState === WebSocket.OPEN) {
          recordingStore.webSocket.send(
            JSON.stringify({ type: 'close', timestamp: Date.now() })
          )
          console.log('已发送WebSocket关闭信号')
        }

        // 正常关闭WebSocket连接
        recordingStore.webSocket.close(1000, '用户主动关闭连接')
        console.log('WebSocket连接已请求关闭')
      } catch (error) {
        console.error('关闭WebSocket连接时出错:', error)
      } finally {
        // 无论如何都要清理store中的WebSocket实例
        recordingStore.setWebSocket(null)
      }
    }
  },
  /**开始录音 */
  startRecorder: async () => {
    if (record.RecordApp && Recorder.IsOpen()) {
      // 清空之前的录音文字
      const recordingStore = useRecordingStore()
      recordingStore.clearRecordingTexts()

      try {
        // 先建立WebSocket连接，等待连接成功
        await record.connectWebSocket()

        // 再次检查连接状态，确保没有错误才开始录音
        if (recordingStore.connectionError) {
          throw new Error(recordingStore.connectionError)
        }

        // 连接成功后开始录音
        record.RecordApp.start()
        return true
      } catch (error) {
        // 如果连接失败，显示错误消息
        ElMessage.error('连接服务器失败，无法开始录音')
        console.error('WebSocket连接失败，无法开始录音:', error)

        // 确保关闭WebSocket连接
        record.closeWebSocket()

        // 关闭麦克风释放资源
        if (record.RecordApp) {
          record.RecordApp.close()
          record.RecordApp = null
          console.log('已关闭麦克风')
        }

        // 重新抛出错误以便调用者知道连接失败
        throw error
      }
    }
    return false
  },
  /** 停止录音 */
  stopRecorder: (fn: ((response: RecordResponse) => void) | null) => {
    try {
      if (!record) {
        console.error('未打开录音')
        return
      }
      record.RecordApp.stop((blob: any, duration: number) => {
        console.log('录音成功', blob, '时长:' + duration + 'ms')
        if (blob) {
          record.recBlob = blob
          const formData = new FormData()
          formData.append('audio', blob)
          if (fn) fn({ loading: true })
        }
        /* eslint-enable */
        record.RecordApp.close()
        record.RecordApp = null

        // 关闭WebSocket连接
        record.closeWebSocket()
      })
    } catch (err) {
      if (fn) fn({ err: err })
      console.error('结束录音出错：' + err)
      record.RecordApp.close()
      record.RecordApp = null
      // 确保连接被关闭
      record.closeWebSocket()
    }
  },

  /**关闭录音，释放麦克风资源 */
  destroyRecorder: () => {
    if (record.RecordApp) {
      record.RecordApp.close()
      record.RecordApp = null
    }
    // 关闭WebSocket连接
    record.closeWebSocket()
  },

  /**暂停 */
  pauseRecorder: () => {
    if (record.RecordApp) {
      record.RecordApp.pause()
      // 发送暂停信号
      const recordingStore = useRecordingStore()
      if (
        recordingStore.webSocket &&
        recordingStore.webSocket.readyState === WebSocket.OPEN
      ) {
        const pauseMsg = { status: 'pause' }
        recordingStore.webSocket.send(JSON.stringify(pauseMsg))
      }
    }
  },
  /**恢复继续录音 */
  resumeRecorder: () => {
    if (record.RecordApp) {
      record.RecordApp.resume()
      // 发送恢复信号
      const recordingStore = useRecordingStore()
      if (
        recordingStore.webSocket &&
        recordingStore.webSocket.readyState === WebSocket.OPEN
      ) {
        const resumeMsg = { status: 'resume' }
        recordingStore.webSocket.send(JSON.stringify(resumeMsg))
      }
    }
  },
}

export default record

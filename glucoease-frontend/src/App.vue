<script>
export default {
  onLaunch: function () {
    console.log('蓝诺 App 启动')
  },
  onShow: function () {
    console.log('蓝诺 App 显示')
  },
  onHide: function () {
    console.log('蓝诺 App 隐藏')
  }
}
</script>

<style lang="scss">
@import './styles/common.scss';

page {
  background-color: #f5f5f5;
  font-size: 32rpx;
  color: #333;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.container {
  padding: 20rpx;
}

.text-primary {
  color: #667eea;
}

.text-secondary {
  color: #999;
}

.bg-primary {
  background-color: #667eea;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 20rpx;
  padding: 24rpx 40rpx;
  font-size: 32rpx;
  text-align: center;
  border: none;
}

.btn-primary:active {
  opacity: 0.8;
}

.input-field {
  background: #f5f5f5;
  border-radius: 16rpx;
  padding: 24rpx 30rpx;
  font-size: 32rpx;
  border: 2rpx solid transparent;
}

.input-field:focus {
  border-color: #667eea;
  background: white;
}

.card {
  background: white;
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}
</style>

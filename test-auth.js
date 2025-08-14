// TG授权登录测试脚本
// 这个脚本用于测试Telegram授权登录的基本功能

console.log('🚀 TG授权登录测试脚本启动');

// 模拟Telegram授权数据
const mockTelegramData = {
  id: 123456789,
  first_name: "测试用户",
  last_name: "测试姓氏",
  username: "testuser",
  photo_url: "https://via.placeholder.com/150",
  auth_date: Math.floor(Date.now() / 1000),
  hash: "mock_hash_string_for_testing"
};

// 测试数据验证函数
function testDataValidation(data) {
  console.log('📊 测试数据验证...');
  
  const requiredFields = ['id', 'first_name', 'hash'];
  const missingFields = requiredFields.filter(field => !data[field]);
  
  if (missingFields.length > 0) {
    console.error('❌ 数据验证失败，缺少字段:', missingFields);
    return false;
  }
  
  if (typeof data.id !== 'number' || data.id <= 0) {
    console.error('❌ 用户ID无效');
    return false;
  }
  
  if (!data.first_name || data.first_name.trim() === '') {
    console.error('❌ 用户名字无效');
    return false;
  }
  
  console.log('✅ 数据验证通过');
  return true;
}

// 测试授权回调函数
function testAuthCallback(data) {
  console.log('🔐 测试授权回调...');
  console.log('收到的授权数据:', data);
  
  if (testDataValidation(data)) {
    console.log('✅ 授权成功！');
    console.log('用户信息:', {
      id: data.id,
      name: `${data.first_name} ${data.last_name || ''}`.trim(),
      username: data.username ? `@${data.username}` : '无用户名',
      authTime: new Date(data.auth_date * 1000).toLocaleString()
    });
    return true;
  } else {
    console.log('❌ 授权失败');
    return false;
  }
}

// 运行测试
console.log('\n=== 开始测试 ===');
const testResult = testAuthCallback(mockTelegramData);

console.log('\n=== 测试结果 ===');
if (testResult) {
  console.log('🎉 所有测试通过！TG授权登录功能正常');
} else {
  console.log('💥 测试失败，请检查代码');
}

console.log('\n=== 测试完成 ===');
console.log('💡 提示：这是一个模拟测试，实际使用时需要真实的Telegram Bot');
console.log('📖 请参考 README.md 了解如何配置和运行真实项目'); 
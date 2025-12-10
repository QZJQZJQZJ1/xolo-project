// seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs'); // 引入文件系统模块

// 1. 修改 Schema：只包含核心数据，去掉 productData
const CodeSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true, index: true },
    currentCount: { type: Number, default: 0 },
    first_time: { type: String, default: "" }
}, { collection: 'xolo_storage' });

const CodeModel = mongoose.model('VerificationCode', CodeSchema);

function generateRandom18Digit() {
    let str = '';
    str += Math.floor(Math.random() * 9) + 1; // 第一位 1-9
    for (let i = 0; i < 17; i++) {
        str += Math.floor(Math.random() * 10);
    }
    return str;
}

async function seedData() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB 连接成功');

        // 可选：清空旧数据
        // await CodeModel.deleteMany({});

        const batchSize = 10000;
        const dbData = [];   // 用于存入数据库的数组
        let txtContent = ""; // 用于写入 txt 的字符串缓冲区

        console.log(`正在生成 ${batchSize} 条数据...`);

        // 1. 先生成你指定的那个测试码
        const fixedCode = "123875625820856449";
        dbData.push({ code: fixedCode });
        txtContent += fixedCode + "\n";

        // 2. 生成随机码
        for (let i = 0; i < batchSize - 1; i++) {
            const rndCode = generateRandom18Digit();
            dbData.push({ code: rndCode });
            txtContent += rndCode + "\n";
        }

        // 3. 批量插入数据库
        console.log('正在写入数据库...');
        await CodeModel.insertMany(dbData);
        console.log(`数据库写入完成：${dbData.length} 条`);

        // 4. 写入 TXT 文件
        console.log('正在导出到 codes.txt...');
        fs.writeFileSync('codes.txt', txtContent, 'utf8');
        console.log('文件导出完成：codes.txt');

        process.exit(0);
    } catch (error) {
        console.error('操作失败:', error);
        process.exit(1);
    }
}

seedData();
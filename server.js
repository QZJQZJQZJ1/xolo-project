// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB Atlas Connected'))
    .catch(err => console.log(err));

// 1. Schema 同步修改：去掉 productData
const CodeSchema = new mongoose.Schema({
    code: String,
    currentCount: Number,
    first_time: String
}, { collection: 'xolo_storage' });

const CodeModel = mongoose.model('VerificationCode', CodeSchema);

// 2. 定义静态产品数据 (写死在这里)
const STATIC_PRODUCT_DATA = {
    name: "Sculptra 塑然雅",
    standard: "2支/盒",
    origin: "法国",
    efficacy: "刺激胶原蛋白生成、紧致提升肌肤、改善肤质、填充面部凹陷、长期抗衰等",
    parts: "适用面部深层皱纹、细纹、法令纹、木偶纹、面部凹陷、下颌线等",
    duration: "2年",
    ingredients: "聚左旋乳酸PLLA150mg+羧甲基纤维素钠90mg+甘露醇127.5mg",
    // 图片路径 (确保 public/images 下有这些图)
    images: ["images/1.png", "images/2.png", "images/3.png", "images/4.png", "images/5.png"]
};

// server.js (部分代码修改)

// ... 前面的代码保持不变 ...

// --- API 接口 ---
// server.js

// ... 前面的代码不变 ...

app.get('/api/verify', async (req, res) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    const { code } = req.query;

    if (!code) return res.json({ status: 'error', message: '请输入防伪码' });

    try {
        const record = await CodeModel.findOne({ code: code });

        if (!record) {
            return res.json({ status: 'not_found' });
        }

        let updateData = { $inc: { currentCount: 1 } };

        // --- 🔴 修改开始：自定义日期格式化 ---
        if (record.currentCount === 0) {
            // 1. 获取上海时间
            const now = new Date();
            const shanghaiTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Shanghai"}));

            // 2. 手动拼接 yyyy-mm-dd HH:mm:ss
            const y = shanghaiTime.getFullYear();
            const m = String(shanghaiTime.getMonth() + 1).padStart(2, '0');
            const d = String(shanghaiTime.getDate()).padStart(2, '0');
            const hh = String(shanghaiTime.getHours()).padStart(2, '0');
            const mm = String(shanghaiTime.getMinutes()).padStart(2, '0');
            const ss = String(shanghaiTime.getSeconds()).padStart(2, '0');

            const timeString = `${y}-${m}-${d} ${hh}:${mm}:${ss}`;

            updateData.first_time = timeString;
            record.first_time = timeString;
        }
        // --- 🔴 修改结束 ---

        const updatedRecord = await CodeModel.findOneAndUpdate(
            { code: code }, updateData, { new: true }
        );

        return res.json({
            status: 'success',
            data: {
                currentCount: updatedRecord.currentCount,
                first_time: updatedRecord.first_time,
                product: STATIC_PRODUCT_DATA
            }
        });

    } catch (error) {
        console.error(error);
        return res.json({ status: 'error' });
    }
});

// ... 后面的代码不变 ...

// ... 后面的监听代码保持不变 ...

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
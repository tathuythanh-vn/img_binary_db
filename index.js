const { Client } = require('pg');
const fs = require('fs').promises;
const path = require('path');

async function upsertImage(filePath, assetName) {
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'Shopping',
    password: 'postgres',
    port: 5432,
  });

  try {
    await client.connect();

    // 1. Chuyển đổi ảnh thành Binary (Buffer) - Không gây lag nhờ 'await'
    const imageBinary = await fs.readFile(filePath);
    const ext = path.extname(filePath).replace('.', '');

    // 2. Câu lệnh SQL "Upsert" (Insert hoặc Update nếu trùng tên)
    // Cần đảm bảo cột 'name' trong DB có ràng buộc UNIQUE
    const sql = `
            INSERT INTO media_assets (name, extension, image_data)
            VALUES ($1, $2, $3)
        `;

    // 3. Thực thi query với tham số (An toàn và tối ưu cho Binary)
    const res = await client.query(sql, [assetName, ext, imageBinary]);

    console.log(`Thành công! ID bản ghi: ${res.rows[0]}`);
  } catch (err) {
    console.error('Lỗi khi lưu ảnh:', err);
  } finally {
    await client.end();
  }
}

// Chạy thử
upsertImage('cat_white.png', 'cat_white.png');

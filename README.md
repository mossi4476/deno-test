# 🚀 Deno Simple App

Một ứng dụng web đơn giản được xây dựng bằng Deno với TypeScript.

## ✨ Tính năng

- HTTP Server đơn giản
- TypeScript support tích hợp
- Không cần `package.json` hay `node_modules`
- Import trực tiếp từ URL
- Giao diện web đẹp mắt với CSS hiện đại
- API endpoints đơn giản

## 🛠️ Yêu cầu hệ thống

- [Deno](https://deno.land/) phiên bản 1.0.0 trở lên

## 📦 Cài đặt Deno

### Windows (PowerShell)
```powershell
irm https://deno.land/install.ps1 | iex
```

### macOS/Linux
```bash
curl -fsSL https://deno.land/install.sh | sh
```

## 🚀 Cách chạy

### 1. Chạy server
```bash
deno task start
```

### 2. Chạy với auto-reload (development)
```bash
deno task dev
```

### 3. Chạy trực tiếp
```bash
deno run --allow-net main.ts
```

## 🌐 Truy cập ứng dụng

Mở trình duyệt và truy cập: http://localhost:8000

## 📡 API Endpoints

- `GET /` - Trang chủ với giao diện web
- `GET /api/time` - Lấy thời gian hiện tại
- `GET /api/hello` - Lời chào ngẫu nhiên
- `GET /api/info` - Thông tin server

## 🛠️ Các lệnh có sẵn

```bash
# Chạy server
deno task start

# Chạy với auto-reload
deno task dev

# Format code
deno task fmt

# Lint code
deno task lint

# Type check
deno task check
```

## 📁 Cấu trúc project

```
deno-simple-app/
├── main.ts          # File chính chứa HTTP server
├── deno.json        # Cấu hình Deno
└── README.md        # Tài liệu hướng dẫn
```

## 🔧 Cấu hình

File `deno.json` chứa:
- Cấu hình tasks
- Import maps
- Compiler options
- Formatting rules
- Linting rules

## 🎯 Tính năng nổi bật

1. **Không cần package manager**: Deno tự động quản lý dependencies
2. **TypeScript native**: Hỗ trợ TypeScript ngay từ đầu
3. **Security by default**: Cần cấp quyền rõ ràng cho các hoạt động
4. **Modern APIs**: Sử dụng Web Standards APIs
5. **Single executable**: Chỉ cần 1 file để chạy

## 🚀 Mở rộng

Bạn có thể mở rộng ứng dụng bằng cách:
- Thêm các API endpoints mới
- Tích hợp database
- Thêm authentication
- Tạo frontend framework
- Deploy lên cloud

## 📚 Tài liệu tham khảo

- [Deno Manual](https://deno.land/manual)
- [Deno Standard Library](https://deno.land/std)
- [Deno API Reference](https://deno.land/api)

## 🤝 Đóng góp

Mọi đóng góp đều được chào đón! Hãy tạo issue hoặc pull request.

## 📄 License

MIT License

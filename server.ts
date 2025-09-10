// Simple HTTP Server với Deno - CRUD API
declare const Deno: any;
const PORT = 8000;

// Data Models
interface User {
  id: string;
  name: string;
  email: string;
  age: number;
  createdAt: string;
  updatedAt: string;
}

// In-memory Database
const users = new Map<string, User>();
let nextId = 1;

// Helper functions
function generateId(): string {
  return (nextId++).toString();
}

function validateUser(data: any): Partial<User> | null {
  if (!data.name || typeof data.name !== 'string') {
    return null;
  }
  if (!data.email || typeof data.email !== 'string') {
    return null;
  }
  if (!data.age || typeof data.age !== 'number' || data.age < 0) {
    return null;
  }
  return {
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    age: data.age
  };
}

// CRUD Operations
async function createUser(data: any): Promise<{ success: boolean; data?: User; error?: string }> {
  const validatedData = validateUser(data);
  if (!validatedData) {
    return { success: false, error: "Dữ liệu không hợp lệ" };
  }

  // Check if email already exists
  for (const user of users.values()) {
    if (user.email === validatedData.email) {
      return { success: false, error: "Email đã tồn tại" };
    }
  }

  const now = new Date().toISOString();
  const user: User = {
    id: generateId(),
    ...validatedData,
    createdAt: now,
    updatedAt: now
  };

  users.set(user.id, user);
  return { success: true, data: user };
}

async function getAllUsers(): Promise<{ success: boolean; data: User[] }> {
  return { success: true, data: Array.from(users.values()) };
}

async function getUserById(id: string): Promise<{ success: boolean; data?: User; error?: string }> {
  const user = users.get(id);
  if (!user) {
    return { success: false, error: "Không tìm thấy user" };
  }
  return { success: true, data: user };
}

async function updateUser(id: string, data: any): Promise<{ success: boolean; data?: User; error?: string }> {
  const user = users.get(id);
  if (!user) {
    return { success: false, error: "Không tìm thấy user" };
  }

  const validatedData = validateUser(data);
  if (!validatedData) {
    return { success: false, error: "Dữ liệu không hợp lệ" };
  }

  // Check if email already exists (excluding current user)
  for (const existingUser of users.values()) {
    if (existingUser.email === validatedData.email && existingUser.id !== id) {
      return { success: false, error: "Email đã tồn tại" };
    }
  }

  const updatedUser: User = {
    ...user,
    ...validatedData,
    updatedAt: new Date().toISOString()
  };

  users.set(id, updatedUser);
  return { success: true, data: updatedUser };
}

async function deleteUser(id: string): Promise<{ success: boolean; error?: string }> {
  if (!users.has(id)) {
    return { success: false, error: "Không tìm thấy user" };
  }

  users.delete(id);
  return { success: true };
}

// Handler function để xử lý các request
async function handler(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const method = request.method;
  
  // CORS Headers
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  // Handle preflight requests
  if (method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  // API Routes
  // GET /api/users - Lấy tất cả users
  if (url.pathname === "/api/users" && method === "GET") {
    const result = await getAllUsers();
    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  // GET /api/users/:id - Lấy user theo ID
  if (url.pathname.startsWith("/api/users/") && method === "GET") {
    const id = url.pathname.split("/")[3];
    const result = await getUserById(id);
    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }

  // POST /api/users - Tạo user mới
  if (url.pathname === "/api/users" && method === "POST") {
    try {
      const body = await request.json();
      const result = await createUser(body);
      return new Response(JSON.stringify(result), {
        status: result.success ? 201 : 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    } catch (error) {
      return new Response(JSON.stringify({ success: false, error: "JSON không hợp lệ" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
  }

  // PUT /api/users/:id - Cập nhật user
  if (url.pathname.startsWith("/api/users/") && method === "PUT") {
    const id = url.pathname.split("/")[3];
    try {
      const body = await request.json();
      const result = await updateUser(id, body);
      return new Response(JSON.stringify(result), {
        status: result.success ? 200 : 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    } catch (error) {
      return new Response(JSON.stringify({ success: false, error: "JSON không hợp lệ" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
  }

  // DELETE /api/users/:id - Xóa user
  if (url.pathname.startsWith("/api/users/") && method === "DELETE") {
    const id = url.pathname.split("/")[3];
    const result = await deleteUser(id);
    return new Response(JSON.stringify(result), {
      status: result.success ? 200 : 404,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
  
  // Route cho trang chủ
  if (url.pathname === "/") {
    const html = `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Deno Simple App</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                max-width: 800px;
                margin: 0 auto;
                padding: 20px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                min-height: 100vh;
            }
            .container {
                background: rgba(255, 255, 255, 0.1);
                padding: 30px;
                border-radius: 15px;
                backdrop-filter: blur(10px);
                box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
            }
            h1 {
                text-align: center;
                margin-bottom: 30px;
                font-size: 2.5em;
            }
            .feature {
                background: rgba(255, 255, 255, 0.2);
                padding: 15px;
                margin: 10px 0;
                border-radius: 8px;
                border-left: 4px solid #4CAF50;
            }
            .btn {
                background: #4CAF50;
                color: white;
                padding: 12px 24px;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                font-size: 16px;
                margin: 10px 5px;
                transition: background 0.3s;
            }
            .btn:hover {
                background: #45a049;
            }
            .btn-danger {
                background: #f44336;
            }
            .btn-danger:hover {
                background: #da190b;
            }
            .form-section {
                background: rgba(255, 255, 255, 0.1);
                padding: 15px;
                margin: 10px 0;
                border-radius: 8px;
                border-left: 4px solid #2196F3;
            }
            .form-section h4 {
                margin-top: 0;
                color: #4CAF50;
            }
            input {
                width: 100%;
                padding: 10px;
                margin: 5px 0;
                border: none;
                border-radius: 4px;
                background: rgba(255, 255, 255, 0.9);
                color: #333;
            }
            input:focus {
                outline: none;
                box-shadow: 0 0 5px #4CAF50;
            }
            .time {
                text-align: center;
                font-size: 1.2em;
                margin-top: 20px;
                padding: 15px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 8px;
            }
            .user-list {
                text-align: left;
                max-height: 300px;
                overflow-y: auto;
            }
            .user-item {
                background: rgba(255, 255, 255, 0.1);
                padding: 10px;
                margin: 5px 0;
                border-radius: 5px;
                border-left: 3px solid #4CAF50;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🚀 Deno Simple App</h1>
            <p>Chào mừng bạn đến với ứng dụng Deno đơn giản!</p>
            
            <div class="feature">
                <h3>✨ Tính năng</h3>
                <ul>
                    <li>HTTP Server đơn giản</li>
                    <li>TypeScript support</li>
                    <li>Không cần package.json</li>
                    <li>Import trực tiếp từ URL</li>
                </ul>
            </div>
            
            <div class="feature">
                <h3>👥 Quản lý Users (CRUD)</h3>
                <div class="form-section">
                    <h4>Thêm User mới</h4>
                    <form id="userForm">
                        <input type="text" id="userName" placeholder="Tên" required>
                        <input type="email" id="userEmail" placeholder="Email" required>
                        <input type="number" id="userAge" placeholder="Tuổi" min="0" required>
                        <button type="submit" class="btn">Thêm User</button>
                    </form>
                </div>
                
                <div class="form-section">
                    <h4>Cập nhật User</h4>
                    <form id="updateForm">
                        <input type="text" id="updateId" placeholder="ID User">
                        <input type="text" id="updateName" placeholder="Tên mới">
                        <input type="email" id="updateEmail" placeholder="Email mới">
                        <input type="number" id="updateAge" placeholder="Tuổi mới" min="0">
                        <button type="submit" class="btn">Cập nhật</button>
                    </form>
                </div>
                
                <div class="form-section">
                    <h4>Xóa User</h4>
                    <form id="deleteForm">
                        <input type="text" id="deleteId" placeholder="ID User cần xóa">
                        <button type="submit" class="btn btn-danger">Xóa User</button>
                    </form>
                </div>
                
                <div class="form-section">
                    <button class="btn" onclick="loadUsers()">Tải danh sách Users</button>
                    <button class="btn" onclick="clearResults()">Xóa kết quả</button>
                </div>
            </div>
            
            <div class="feature">
                <h3>🔧 API Endpoints khác</h3>
                <p>Thử các endpoint sau:</p>
                <button class="btn" onclick="fetchData('/api/time')">Thời gian hiện tại</button>
                <button class="btn" onclick="fetchData('/api/hello')">Lời chào</button>
                <button class="btn" onclick="fetchData('/api/info')">Thông tin server</button>
            </div>
            
            <div id="result" class="time" style="display: none;"></div>
        </div>
        
        <script>
            // CRUD Functions
            async function createUser() {
                const name = document.getElementById('userName').value;
                const email = document.getElementById('userEmail').value;
                const age = parseInt(document.getElementById('userAge').value);
                
                try {
                    const response = await fetch('/api/users', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, email, age })
                    });
                    const result = await response.json();
                    showResult(result.success ? 'Tạo user thành công!' : 'Lỗi: ' + result.error, result);
                    if (result.success) {
                        document.getElementById('userForm').reset();
                    }
                } catch (error) {
                    showResult('Lỗi: ' + error.message);
                }
            }
            
            async function updateUser() {
                const id = document.getElementById('updateId').value;
                const name = document.getElementById('updateName').value;
                const email = document.getElementById('updateEmail').value;
                const age = parseInt(document.getElementById('updateAge').value);
                
                if (!id) {
                    showResult('Vui lòng nhập ID user');
                    return;
                }
                
                const data = {};
                if (name) data.name = name;
                if (email) data.email = email;
                if (age) data.age = age;
                
                try {
                    const response = await fetch('/api/users/' + id, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data)
                    });
                    const result = await response.json();
                    showResult(result.success ? 'Cập nhật user thành công!' : 'Lỗi: ' + result.error, result);
                    if (result.success) {
                        document.getElementById('updateForm').reset();
                    }
                } catch (error) {
                    showResult('Lỗi: ' + error.message);
                }
            }
            
            async function deleteUser() {
                const id = document.getElementById('deleteId').value;
                
                if (!id) {
                    showResult('Vui lòng nhập ID user');
                    return;
                }
                
                if (!confirm('Bạn có chắc chắn muốn xóa user này?')) {
                    return;
                }
                
                try {
                    const response = await fetch('/api/users/' + id, {
                        method: 'DELETE'
                    });
                    const result = await response.json();
                    showResult(result.success ? 'Xóa user thành công!' : 'Lỗi: ' + result.error, result);
                    if (result.success) {
                        document.getElementById('deleteForm').reset();
                    }
                } catch (error) {
                    showResult('Lỗi: ' + error.message);
                }
            }
            
            async function loadUsers() {
                try {
                    const response = await fetch('/api/users');
                    const result = await response.json();
                    
                    if (result.success) {
                        let html = '<strong>Danh sách Users:</strong><br><div class="user-list">';
                        if (result.data.length === 0) {
                            html += '<p>Chưa có user nào</p>';
                        } else {
                            result.data.forEach(user => {
                                html += \`<div class="user-item">
                                    <strong>ID:</strong> \${user.id} | 
                                    <strong>Tên:</strong> \${user.name} | 
                                    <strong>Email:</strong> \${user.email} | 
                                    <strong>Tuổi:</strong> \${user.age}<br>
                                    <small>Tạo: \${new Date(user.createdAt).toLocaleString('vi-VN')}</small>
                                </div>\`;
                            });
                        }
                        html += '</div>';
                        showResult(html);
                    } else {
                        showResult('Lỗi: ' + result.error);
                    }
                } catch (error) {
                    showResult('Lỗi: ' + error.message);
                }
            }
            
            function clearResults() {
                document.getElementById('result').style.display = 'none';
            }
            
            function showResult(message, data = null) {
                const resultDiv = document.getElementById('result');
                resultDiv.style.display = 'block';
                let html = '<strong>Kết quả:</strong><br>' + message;
                if (data) {
                    html += '<br><pre>' + JSON.stringify(data, null, 2) + '</pre>';
                }
                resultDiv.innerHTML = html;
            }
            
            async function fetchData(endpoint) {
                try {
                    const response = await fetch(endpoint);
                    const data = await response.text();
                    showResult(data);
                } catch (error) {
                    showResult('Lỗi: ' + error.message);
                }
            }
            
            // Event Listeners
            document.getElementById('userForm').addEventListener('submit', (e) => {
                e.preventDefault();
                createUser();
            });
            
            document.getElementById('updateForm').addEventListener('submit', (e) => {
                e.preventDefault();
                updateUser();
            });
            
            document.getElementById('deleteForm').addEventListener('submit', (e) => {
                e.preventDefault();
                deleteUser();
            });
        </script>
    </body>
    </html>
    `;
    
    return new Response(html, {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
  
  // API endpoint cho thời gian
  if (url.pathname === "/api/time") {
    const now = new Date();
    const timeString = now.toLocaleString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    
    return new Response(`Thời gian hiện tại: ${timeString}`, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  
  // API endpoint cho lời chào
  if (url.pathname === "/api/hello") {
    const greetings = [
      "Xin chào! 👋",
      "Chào mừng bạn! 🎉",
      "Hello World! 🌍",
      "Hola! 🚀",
      "Bonjour! ☀️"
    ];
    const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
    
    return new Response(randomGreeting, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  
  // API endpoint cho thông tin server
  if (url.pathname === "/api/info") {
    const info = {
      server: "Deno HTTP Server",
      version: Deno.version.deno,
      platform: Deno.build.os,
      uptime: "Đang chạy",
      timestamp: new Date().toISOString()
    };
    
    return new Response(JSON.stringify(info, null, 2), {
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  }
  
  // 404 Not Found
  return new Response("404 - Trang không tìm thấy", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

// Khởi động server
console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
console.log(`📱 Mở trình duyệt và truy cập: http://localhost:${PORT}`);
console.log(`⏹️  Nhấn Ctrl+C để dừng server`);

Deno.serve({ port: PORT }, handler);

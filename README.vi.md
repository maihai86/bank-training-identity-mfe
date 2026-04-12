# Identity MFE

Micro-frontend cho UC-01 (Onboarding & Identity) của Hệ Sinh Thái Ngân Hàng Số VietDigiBank.

Xử lý tất cả các luồng nhận dạng người dùng: đăng ký, eKYC, cài đặt MFA, đăng nhập, xác thực sinh học, đặt lại mật khẩu, quản lý thiết bị đáng tin cậy và quản lý phiên làm việc. Chạy trên cổng **4201** và được tải biếng bởi Shell App thông qua Native Federation.

---

## Tổng Quan Kiến Trúc

```
Shell App (host)
└── identity-mfe (remote @ http://localhost:4201)
    ├── /auth/login           → LoginPageComponent
    ├── /auth/register        → RegistrationPageComponent (wizard 3 bước)
    ├── /auth/kyc             → EkycWizardPageComponent (wizard 4 bước)
    ├── /auth/mfa-setup       → Luồng cài đặt MFA
    ├── /auth/reset-password  → Luồng đặt lại thông tin đăng nhập
    ├── /account/devices      → DeviceListComponent
    └── /account/sessions     → SessionListComponent
```

**Stack công nghệ:** Angular 19 · Native Federation · NgRx Signals · Angular Material 3 · Zoneless CD · Playwright E2E

---

## Điều Kiện Tiên Quyết

| Công cụ | Phiên bản | Ghi chú |
|---------|----------|--------|
| Node.js | ≥ 20 LTS | |
| Angular CLI | ≥ 19 | `npm i -g @angular/cli` |
| Docker | Phiên bản gần đây | Cho các dịch vụ backend cục bộ |
| Chrome / Chromium | Mới nhất | Cần thiết cho các bài kiểm tra Karma |

Master repository (để project nắm được tài liệu và context của master project khi dùng Claude Code): https://github.com/maihai86/Banking-Training
Clone master repository: `https://github.com/maihai86/Banking-Training.git`
Đi tới thư mục master: `cd base-training`
Clone repository này.
```bash
git clone https://github.com/maihai86/bank-training-identity-mfe.git frontend-identity-mfe
```


**Các dịch vụ backend cục bộ** (cần thiết để có đầy đủ chức năng):

| Dịch vụ | URL | Cách khởi động |
|---------|-----|-------------|
| IAM Service (.NET 9) | `http://localhost:8080` | `cd ../backend-iam && dotnet run` |
| Keycloak | `http://localhost:9090` | `docker compose up keycloak` |
| KYC Service (.NET 9) | `http://localhost:8081` | `cd ../backend-kyc && dotnet run` |

> MFE khởi động mà không cần các dịch vụ backend nhưng tất cả các lệnh gọi API sẽ thất bại.

---

## Chạy

### Cài đặt dependencies

```bash
npm install
```

### Máy chủ phát triển

```bash
npm start
# Dev server tại http://localhost:4201
# Tải lại nóng được bật
```

MFE chạy độc lập với `index.html` của riêng nó. Để tải nó bên trong Shell App, hãy khởi động Shell riêng biệt và nó sẽ tìm nạp `remoteEntry.json` từ cổng 4201.

### Cấu hình môi trường

Cấu hình môi trường nằm trong `src/environments/`:

```typescript
// src/environments/environment.ts  (phát triển)
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:8080/api/v1',
  keycloakUrl: 'http://localhost:9090',
  keycloakRealm: 'banking',
  keycloakClientId: 'identity-mfe',
};
```

Để trỏ đến một backend khác, hãy chỉnh sửa `environment.ts` — không cần xây dựng lại ở chế độ dev.

---

## Gỡ lỗi

### VS Code

Tạo `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "chrome",
      "request": "launch",
      "name": "Debug Identity MFE",
      "url": "http://localhost:4201",
      "webRoot": "${workspaceFolder}/src",
      "sourceMapPathOverrides": {
        "webpack:///./src/*": "${webRoot}/*"
      }
    }
  ]
}
```

Khởi động máy chủ dev (`npm start`) rồi nhấn F5.

### Angular DevTools

Cài đặt tiện ích mở rộng Chrome [Angular DevTools](https://angular.dev/tools/devtools). Nó cung cấp:
- Kiểm tra cây thành phần
- Giá trị Signal theo thời gian thực
- Lập hồ sơ phát hiện thay đổi

### NgRx Signals DevTools

Sử dụng tiện ích mở rộng trình duyệt [Redux DevTools Extension](https://chrome.google.com/webstore/detail/redux-devtools/). Các kho lưu trữ NgRx Signals hiển thị trạng thái của chúng khi devtools được cài đặt.

### Gỡ lỗi các yêu cầu HTTP

Tất cả các yêu cầu bao gồm tiêu đề `X-Correlation-ID` (UUID cho mỗi yêu cầu). Sử dụng DevTools của trình duyệt → tab Mạng → lọc theo ID tương quan để theo dõi một yêu cầu trên các dịch vụ.

### Gỡ lỗi trạng thái token

Mở bảng điều khiển trình duyệt và chạy:

```javascript
// Kiểm tra kho lưu trữ token (Angular DI có thể truy cập được qua ng.getComponent)
// Thay vào đó hãy sử dụng Angular DevTools để có giao diện thích hợp
```

### Tệp bài kiểm tra đơn

```bash
npx ng test --include="tests/unit/features/login/**/*.spec.ts" --watch=false
```

---

## Kiểm tra

```bash
npm run test          # Bài kiểm tra đơn vị + báo cáo phạm vi (Karma + Jasmine)
npm run test:ci       # Các bài kiểm tra đơn vị headless (cho đường ống CI)
npm run e2e           # Các bài kiểm tra E2E Playwright (cần máy chủ dev đang chạy)
```

Báo cáo phạm vi được tạo tại `coverage/identity-mfe/index.html`.

Đối với các bài kiểm tra E2E, máy chủ dev phải chạy trước:

```bash
# Terminal 1
npm start

# Terminal 2
npm run e2e
```

---

## Lint & Kiểm tra kiểu

```bash
npm run lint          # Angular ESLint
npx tsc --noEmit      # Kiểm tra loại TypeScript mà không phát hành tệp
```

---

## Xuất bản / Triển khai

### 1. Xây dựng sản xuất

```bash
npm run build:prod
# Đầu ra: dist/identity-mfe/
```

Bản dựng đầu ra:
- `remoteEntry.json` — Bản kê khai Native Federation (phải có thể truy cập công khai)
- Các khối JS/CSS tĩnh với hash nội dung

### 2. Cấu hình Shell App

Shell App cần biết URL sản xuất của MFE này. Đặt URL từ xa trong `federation.config.ts` của Shell hoặc thông qua biến môi trường:

```typescript
// shell/federation.config.ts
remotes: {
  'identity-mfe': process.env['IDENTITY_MFE_URL'] + '/remoteEntry.json',
  // ví dụ: https://identity.vietdigibank.com/remoteEntry.json
}
```

### 3. Triển khai

```bash
# Sao chép dist/identity-mfe/ sang lưu trữ tĩnh của bạn (S3, Azure Blob, NGINX, v.v.)
# Đảm bảo remoteEntry.json được phục vụ với:
#   Cache-Control: no-cache   (vì vậy Shell luôn tìm nạp bản kê khai mới nhất)
#   CORS: Access-Control-Allow-Origin: <shell-domain>

# Ví dụ: tải lên Azure Blob Storage
az storage blob upload-batch \
  --source dist/identity-mfe \
  --destination '$web' \
  --account-name vietdigibank-identity-mfe \
  --overwrite
```

### 4. Các tiêu đề HTTP cần thiết để lưu trữ

```
# remoteEntry.json
Cache-Control: no-cache, no-store, must-revalidate
Access-Control-Allow-Origin: https://app.vietdigibank.com

# Các khối JS/CSS (tên tệp được hash nội dung)
Cache-Control: public, max-age=31536000, immutable
```

### 5. Môi trường sản xuất

Đặt các biến môi trường vào thời gian xây dựng hoặc sử dụng thay thế tệp của Angular trong `angular.json`:

```bash
ng build --configuration production
# Sử dụng src/environments/environment.production.ts
```

### 6. Docker (tùy chọn)

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build:prod

FROM nginx:alpine
COPY --from=build /app/dist/identity-mfe /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
```

---

## Cấu Trúc Dự Án

```
src/app/
├── core/            # Các dịch vụ singleton (được cung cấp trong root)
├── features/        # Các khu vực tính năng được tải biếng (một thư mục cho mỗi use case)
│   ├── login/
│   ├── registration/
│   ├── ekyc/
│   ├── mfa-setup/
│   ├── reset-credentials/
│   ├── biometric-auth/
│   ├── trusted-devices/
│   └── active-sessions/
└── shared/          # Các thành phần, pipe, trình xác thực có thể tái sử dụng
    └── design-system/   # Hệ thống thiết kế ngân hàng (bộ bao gồm Material 3)
tests/
├── unit/            # Các thông số kỹ thuật Jasmine (phản ánh cấu trúc src/app)
├── integration/     # Các bài kiểm tra tích hợp TestBed
└── e2e/             # Các bài kiểm tra Playwright
```

Xem `CLAUDE.md` để biết chi tiết kiến trúc đầy đủ và các quy ước mã hóa.

---

## Tài Liệu Liên Quan

| Tài liệu | Vị trí |
|----------|--------|
| Thiết kế Frontend UC-01 | `../docs/design/uc01/uc01-frontend-identity-mfe.md` |
| Tổng quan UC-01 | `../docs/design/uc01/uc01-overview.md` |
| Thiết kế IAM Service | `../docs/design/uc01/uc01-backend-iam-service.md` |
| Thiết kế KYC Service | `../docs/design/uc01/uc01-backend-kyc-service.md` |
| Hệ thống thiết kế UI | `../docs/design/ui-design-proposal.md` |
| Các bản mô phỏng UI | `../docs/design/uc01/ui-mockups/` |
| Kiến trúc hệ thống | `../docs/architecture/digital-banking-architecture-design.md` |

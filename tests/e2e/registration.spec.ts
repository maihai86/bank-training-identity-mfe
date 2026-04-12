import { test, expect, Page } from '@playwright/test';

async function goToRegister(page: Page) {
  await page.goto('/auth/register');
}

test.describe('Registration flow', () => {
  test.beforeEach(async ({ page }) => {
    await goToRegister(page);
  });

  test('displays step 1 (personal info) on first visit', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Đăng ký tài khoản' })).toBeVisible();
    await expect(page.getByLabel('Họ')).toBeVisible();
    await expect(page.getByLabel('Tên')).toBeVisible();
    await expect(page.getByLabel('Ngày sinh')).toBeVisible();
  });

  test('step indicator shows step 1 active', async ({ page }) => {
    await expect(page.locator('id-step-indicator')).toBeVisible();
  });

  test('validates required fields in step 1', async ({ page }) => {
    // Click Next without filling
    await page.getByRole('button', { name: /tiếp theo/i }).click();
    await expect(page.getByText(/bắt buộc/i).first()).toBeVisible();
  });

  test('progresses to step 2 after filling step 1', async ({ page }) => {
    await page.getByLabel('Họ').fill('Nguyen');
    await page.getByLabel('Tên').fill('Van A');
    await page.getByLabel('Ngày sinh').fill('1990-01-15');
    await page.getByRole('button', { name: /tiếp theo/i }).click();

    // Step 2: contact info
    await expect(page.getByLabel('Email')).toBeVisible({ timeout: 3000 });
    await expect(page.getByLabel('Số điện thoại')).toBeVisible();
  });

  test('validates Vietnamese phone number in step 2', async ({ page }) => {
    // Navigate to step 2
    await page.getByLabel('Họ').fill('Nguyen');
    await page.getByLabel('Tên').fill('Van A');
    await page.getByLabel('Ngày sinh').fill('1990-01-15');
    await page.getByRole('button', { name: /tiếp theo/i }).click();

    await page.getByLabel('Email').fill('vana@test.com');
    await page.getByLabel('Số điện thoại').fill('0112345678'); // invalid prefix
    await page.getByLabel('Số điện thoại').blur();

    await expect(page.getByText(/số điện thoại không hợp lệ/i)).toBeVisible();
  });

  test('navigates back to login from registration', async ({ page }) => {
    await page.getByRole('link', { name: 'Đăng nhập' }).click();
    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test('shows MFE brand header', async ({ page }) => {
    await expect(page.getByText('VietDigiBank')).toBeVisible();
  });

  test('shows API error when email already exists', async ({ page }) => {
    // Fill all steps
    await page.getByLabel('Họ').fill('Nguyen');
    await page.getByLabel('Tên').fill('Van A');
    await page.getByLabel('Ngày sinh').fill('1990-01-15');
    await page.getByRole('button', { name: /tiếp theo/i }).click();

    await page.getByLabel('Email').fill('existing@test.com');
    await page.getByLabel('Số điện thoại').fill('0912345678');
    await page.getByRole('button', { name: /tiếp theo/i }).click();

    await page.getByLabel('Mật khẩu', { exact: true }).fill('Test@1234!');
    await page.getByLabel('Xác nhận mật khẩu').fill('Test@1234!');
    // Accept terms if checkbox exists
    const termsCheckbox = page.getByRole('checkbox');
    if (await termsCheckbox.isVisible()) {
      await termsCheckbox.check();
    }

    // Mock API to return EMAIL_EXISTS
    await page.route('**/api/v1/auth/register', (route) => {
      route.fulfill({
        status: 409,
        contentType: 'application/json',
        body: JSON.stringify({ code: 'EMAIL_EXISTS', message: 'Email already exists' }),
      });
    });

    await page.getByRole('button', { name: /đăng ký|hoàn tất/i }).click();
    await expect(page.getByText(/email này đã được sử dụng/i)).toBeVisible({ timeout: 5000 });
  });
});

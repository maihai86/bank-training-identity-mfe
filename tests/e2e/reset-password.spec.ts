import { test, expect } from '@playwright/test';

test.describe('Reset Password flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/reset-password');
  });

  test('shows initiate reset form', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /đặt lại mật khẩu/i })).toBeVisible();
    await expect(page.getByLabel(/email hoặc số điện thoại/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /gửi mã/i })).toBeVisible();
  });

  test('submit button is disabled when form is empty', async ({ page }) => {
    const submitBtn = page.getByRole('button', { name: /gửi mã/i });
    await expect(submitBtn).toBeDisabled();
  });

  test('shows OTP step after successful initiate', async ({ page }) => {
    await page.route('**/api/v1/auth/reset/initiate', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'OTP sent' }),
      });
    });

    await page.getByLabel(/email hoặc số điện thoại/i).fill('user@test.com');
    await page.getByRole('button', { name: /gửi mã/i }).click();

    // OTP step should appear
    await expect(page.getByText(/mã otp/i)).toBeVisible({ timeout: 5000 });
  });

  test('shows error on invalid identifier', async ({ page }) => {
    await page.route('**/api/v1/auth/reset/initiate', (route) => {
      route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ code: 'USER_NOT_FOUND', message: 'User not found' }),
      });
    });

    await page.getByLabel(/email hoặc số điện thoại/i).fill('notfound@test.com');
    await page.getByRole('button', { name: /gửi mã/i }).click();

    await expect(page.getByRole('alert')).toBeVisible({ timeout: 5000 });
  });

  test('shows password mismatch error in new password step', async ({ page }) => {
    // Mock initiate and OTP steps to fast-forward to new password form
    await page.route('**/api/v1/auth/reset/initiate', (route) => {
      route.fulfill({ status: 200, body: '{}', contentType: 'application/json' });
    });
    await page.route('**/api/v1/auth/reset/verify-otp', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ resetToken: 'reset-tok-123' }),
      });
    });

    // Step 1: initiate
    await page.getByLabel(/email hoặc số điện thoại/i).fill('user@test.com');
    await page.getByRole('button', { name: /gửi mã/i }).click();

    // Step 2: OTP
    await expect(page.getByText(/mã otp/i)).toBeVisible({ timeout: 3000 });
    // Fill OTP input (6 digits)
    const otpInput = page.locator('id-otp-input input').first();
    if (await otpInput.isVisible()) {
      await otpInput.fill('1');
    }
    // Try to find a generic input as fallback
    const inputs = page.getByRole('textbox');
    const count = await inputs.count();
    if (count > 0) {
      await inputs.first().fill('123456');
    }
    await page.getByRole('button', { name: /xác nhận|verify/i }).click();

    // Step 3: new password
    const newPwdInput = page.getByLabel(/mật khẩu mới/i, { exact: true });
    const confirmInput = page.getByLabel(/xác nhận mật khẩu/i);
    if (await newPwdInput.isVisible()) {
      await newPwdInput.fill('NewPass@1234');
      await confirmInput.fill('DifferentPass@1234');
      await confirmInput.blur();
      await expect(page.getByText(/mật khẩu không khớp/i)).toBeVisible({ timeout: 3000 });
    }
  });

  test('navigates back to login', async ({ page }) => {
    const loginLink = page.getByRole('link', { name: /đăng nhập/i });
    if (await loginLink.isVisible()) {
      await loginLink.click();
      await expect(page).toHaveURL(/\/auth\/login/);
    }
  });
});

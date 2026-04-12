import { test, expect, Page } from '@playwright/test';

// Helpers
async function fillLoginForm(page: Page, email: string, password: string) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Mật khẩu').fill(password);
}

test.describe('Login flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/auth/login');
    await expect(page.getByRole('heading', { name: 'Đăng nhập' })).toBeVisible();
  });

  test('shows login form on /auth/login', async ({ page }) => {
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Mật khẩu')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Đăng nhập' })).toBeVisible();
  });

  test('submit button is disabled when form is empty', async ({ page }) => {
    const submitBtn = page.getByRole('button', { name: 'Đăng nhập' });
    await expect(submitBtn).toBeDisabled();
  });

  test('shows email validation error on invalid email', async ({ page }) => {
    await page.getByLabel('Email').fill('not-an-email');
    await page.getByLabel('Mật khẩu').fill('anypassword');
    await page.getByLabel('Email').blur();

    await expect(page.getByText('Email không hợp lệ')).toBeVisible();
  });

  test('shows required error when email is empty and touched', async ({ page }) => {
    await page.getByLabel('Email').click();
    await page.getByLabel('Mật khẩu').click();
    await expect(page.getByText('Email là bắt buộc')).toBeVisible();
  });

  test('navigates to register page via link', async ({ page }) => {
    await page.getByRole('link', { name: 'Đăng ký ngay' }).click();
    await expect(page).toHaveURL(/\/auth\/register/);
  });

  test('navigates to reset password page via forgot password link', async ({ page }) => {
    await page.getByRole('link', { name: 'Quên mật khẩu?' }).click();
    await expect(page).toHaveURL(/\/auth\/reset-password/);
  });

  test('shows loading state and MFA challenge on MFA_REQUIRED response', async ({ page }) => {
    // Intercept the login API call
    await page.route('**/api/v1/auth/login', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          status: 'MFA_REQUIRED',
          mfaSessionToken: 'mfa-tok-123',
          mfaType: 'TOTP',
        }),
      });
    });

    await fillLoginForm(page, 'user@test.com', 'Test@1234');
    await page.getByRole('button', { name: 'Đăng nhập' }).click();

    // MFA challenge should appear
    await expect(page.getByText('Xác thực hai yếu tố')).toBeVisible({ timeout: 5000 });
  });

  test('shows error message on invalid credentials', async ({ page }) => {
    await page.route('**/api/v1/auth/login', (route) => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid credentials',
        }),
      });
    });

    await fillLoginForm(page, 'user@test.com', 'wrongpassword');
    await page.getByRole('button', { name: 'Đăng nhập' }).click();

    await expect(page.getByRole('alert')).toBeVisible({ timeout: 5000 });
  });

  test('shows security badge', async ({ page }) => {
    await expect(page.locator('id-security-badge')).toBeVisible();
  });
});

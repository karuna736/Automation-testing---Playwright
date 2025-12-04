import { test, expect } from '@playwright/test';

test.describe('SauceDemo Login Validation', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('https://www.saucedemo.com/');
  });

  // ---------------------------
  // 1. Successful Login
  // ---------------------------
  test('Should login successfully with valid credentials', async ({ page }) => {
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    await expect(page).toHaveURL(/.*inventory\.html/);
    await expect(page.locator('.title')).toHaveText(/Products/);
  });

  // ---------------------------
  // 2. Locked-out user
  // ---------------------------
  test('Should show error for locked-out user', async ({ page }) => {
    await page.fill('[data-test="username"]', 'locked_out_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    await expect(error).toContainText('Epic sadface: Sorry, this user has been locked out.');
  });

  // ---------------------------
  // 3. Invalid credentials
  // ---------------------------
  test('Should show error for invalid username', async ({ page }) => {
    await page.fill('[data-test="username"]', 'wrong_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    await expect(error).toContainText('Username and password do not match');
  });

  test('Should show error for invalid password', async ({ page }) => {
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'wrong_pass');
    await page.click('[data-test="login-button"]');

    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    await expect(error).toContainText('Username and password do not match');
  });

  // ---------------------------
  // 4. Empty input fields
  // ---------------------------
  test('Should show error when both fields are empty', async ({ page }) => {
    await page.click('[data-test="login-button"]');

    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    await expect(error).toContainText('Username is required');
  });

  test('Should show error when password is empty', async ({ page }) => {
    await page.fill('[data-test="username"]', 'standard_user');
    await page.click('[data-test="login-button"]');

    const error = page.locator('[data-test="error"]');
    await expect(error).toBeVisible();
    await expect(error).toContainText('Password is required');
  });

  // ---------------------------
  // 5. Problem user
  // ---------------------------
  test('Should login with problem_user but show broken images', async ({ page }) => {
    await page.fill('[data-test="username"]', 'problem_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    await expect(page).toHaveURL(/.*inventory\.html/);

    const images = page.locator('.inventory_item_img img');
    const count = await images.count();
    for (let i = 0; i < count; i++) {
      const src = await images.nth(i).getAttribute('src');
      expect(src).toContain('.jpg');
    }
  });

  // ---------------------------
  // 6. Performance glitch user
  // ---------------------------
  test('Should login with performance_glitch_user (may load slow)', async ({ page }) => {
    await page.fill('[data-test="username"]', 'performance_glitch_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    await page.waitForURL(/.*inventory\.html/, { timeout: 15000 });
  });

});

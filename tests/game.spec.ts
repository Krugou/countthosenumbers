import { test, expect, Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/countthosenumbers/');
  await page.getByLabel('Close modal').click();
  await recordNumbers(page);
});

const display = (page: Page) => page.getByLabel('Game display area');

/** Records every number as it is shown; polling could miss the short-lived ones. */
const recordNumbers = (page: Page) =>
  page.evaluate(() => {
    const seen: number[] = [];
    let last: Element | null = null;
    new MutationObserver(() => {
      const element = document.querySelector('[data-testid="sequence-number"]');
      if (element && element !== last) seen.push(Number(element.textContent));
      last = element;
    }).observe(document.body, { childList: true, subtree: true });
    (window as unknown as { seen: number[] }).seen = seen;
  });

/** Waits for the answer prompt and returns the numbers shown since the last call. */
const watchSequence = async (page: Page, count: number) => {
  await expect(page.locator('#answer-input')).toBeVisible({ timeout: 10000 });
  const numbers = await page.evaluate(() =>
    (window as unknown as { seen: number[] }).seen.splice(0)
  );
  expect(numbers).toHaveLength(count);
  return numbers;
};

const answer = async (page: Page, value: number) => {
  await page.locator('#answer-input').fill(String(value));
  await page.keyboard.press('Enter');
};

const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);

test('correct answers advance levels and a wrong one ends the game', async ({ page }) => {
  await page.getByLabel('Numbers Count').selectOption('3');
  await page.getByLabel('Difficulty').selectOption('easy');
  await expect(page.getByText('Leaderboard - Easy')).toBeVisible();
  await display(page).getByRole('button', { name: 'Start Game' }).click();

  // Level 3 is the first to add an extra number
  for (const [level, count] of [[1, 3], [2, 3], [3, 4]]) {
    const numbers = await watchSequence(page, count);
    expect(Math.max(...numbers)).toBeLessThanOrEqual(10);
    await expect(page.locator('#answer-input')).toHaveCount(1);
    await answer(page, sum(numbers));
    await expect(page.getByText('Correct!')).toBeVisible();
    await page.getByRole('button', { name: `Start Level ${level + 1}` }).click();
  }

  const numbers = await watchSequence(page, 4);
  await answer(page, sum(numbers) + 1);
  await expect(page.getByText('Wrong answer!')).toBeVisible();
  await expect(page.getByText(`= ${sum(numbers)}`)).toBeVisible();
  await expect(page.getByText('Log in or play as a guest')).toBeVisible();

  await page.getByRole('button', { name: 'Play Again' }).click();
  await expect(display(page).getByText('1 / 3')).toBeVisible();
});

test('ending mid-sequence stays ended', async ({ page }) => {
  await page.getByLabel('Numbers Count').selectOption('3');
  await display(page).getByRole('button', { name: 'Start Game' }).click();
  await expect(display(page).getByText('1 / 3')).toBeVisible();
  await page.getByLabel('End current game').click();
  await page.waitForTimeout(4000);
  await expect(page.getByText('Game ended')).toBeVisible();
  await expect(page.locator('#answer-input')).toHaveCount(0);
});

test('running out of time ends the game', async ({ page }) => {
  await page.clock.install();
  await page.reload();
  await page.getByLabel('Close modal').click();
  await recordNumbers(page);
  await page.getByLabel('Numbers Count').selectOption('3');
  await display(page).getByRole('button', { name: 'Start Game' }).click();
  await watchSequence(page, 3);
  await page.clock.runFor(21000);
  await expect(page.getByText("Time's up!")).toBeVisible();
});

test('3D style plays through to the answer without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.getByLabel('Visual Style').selectOption('3d');
  await page.getByLabel('Numbers Count').selectOption('3');
  await display(page).getByRole('button', { name: 'Start Game' }).click();
  await expect(display(page).locator('canvas')).toBeVisible();
  await expect(page.locator('#answer-input')).toBeVisible({ timeout: 10000 });
  expect(errors).toEqual([]);
});

test('unusable saved settings fall back to defaults', async ({ page }) => {
  await page.evaluate(() =>
    localStorage.setItem('gameSettings', '{"difficulty":"medium","numbersCount":null}')
  );
  await page.reload();
  await expect(page.getByLabel('Numbers Count')).toHaveValue('5');
});

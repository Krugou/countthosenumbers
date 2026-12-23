import { test, expect, Page } from '@playwright/test';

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

const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);

const tapAnswer = async (page: Page, value: number) => {
  const keypad = page.getByRole('group', { name: 'Keypad' });
  for (const digit of String(value)) {
    await keypad.getByRole('button', { name: digit, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Submit answer' }).click();
};

const useThreeNumbers = async (page: Page) => {
  await page.getByLabel('Fewer numbers').click();
  await page.getByLabel('Fewer numbers').click();
};

const start = (page: Page) => page.getByRole('button', { name: 'Start game' }).click();

test.beforeEach(async ({ page }) => {
  await page.goto('/countthosenumbers/');
  await recordNumbers(page);
});

test('play levels, lose, and get on the leaderboard', async ({ page }) => {
  await page.getByText('Easy', { exact: true }).click();
  await expect(page.getByText('Top scores: easy')).toBeVisible();
  await useThreeNumbers(page);
  await start(page);

  // Level 3 is the first to add an extra number
  for (const [level, count] of [[1, 3], [2, 3], [3, 4]]) {
    const numbers = await watchSequence(page, count);
    expect(Math.max(...numbers)).toBeLessThanOrEqual(10);
    if (level === 2) {
      // A physical keyboard works as well as the keypad
      await page.keyboard.type(String(sum(numbers)));
      await page.keyboard.press('Enter');
    } else {
      await tapAnswer(page, sum(numbers));
    }
    await page.getByRole('button', { name: `Go to level ${level + 1}` }).click();
  }

  const numbers = await watchSequence(page, 4);
  await tapAnswer(page, sum(numbers) + 1);
  await expect(page.getByText('Wrong!')).toBeVisible();
  await expect(page.getByText(`= ${sum(numbers)}`)).toBeVisible();

  const board = page.getByRole('region', { name: 'Leaderboard' });
  await expect(board.getByRole('listitem')).toHaveCount(1);
  await page.getByLabel('Your name').fill('Ada');
  await expect(board.getByRole('listitem')).toContainText('Ada');

  await page.getByRole('button', { name: 'Menu' }).click();
  await page.reload();
  await expect(board.getByRole('listitem')).toContainText('Ada');
});

test('ending mid-sequence stays ended', async ({ page }) => {
  await useThreeNumbers(page);
  await start(page);
  await expect(page.getByTestId('sequence-number')).toBeVisible();
  await page.getByRole('button', { name: 'End game' }).click();
  await page.waitForTimeout(4000);
  await expect(page.getByText('Game over')).toBeVisible();
  await expect(page.locator('#answer-input')).toHaveCount(0);
});

test('running out of time ends the game', async ({ page }) => {
  await page.clock.install();
  await page.reload();
  await recordNumbers(page);
  await useThreeNumbers(page);
  await start(page);
  await watchSequence(page, 3);
  await page.clock.runFor(21000);
  await expect(page.getByText("Time's up!")).toBeVisible();
});

test('3D style plays through without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.getByText('3D', { exact: true }).click();
  await useThreeNumbers(page);
  await start(page);
  await expect(page.locator('canvas')).toBeVisible();
  await expect(page.locator('#answer-input')).toBeVisible({ timeout: 10000 });
  expect(errors).toEqual([]);
});

test('unusable saved data falls back to defaults', async ({ page }) => {
  await page.evaluate(() => {
    localStorage.setItem('gameSettings.v2', '{"difficulty":"medium","numbersCount":null}');
    localStorage.setItem('leaderboard', '{"easy":5,"medium":[null,{"id":1}]}');
  });
  await page.reload();
  await expect(page.getByRole('status', { name: 'Starting numbers' })).toHaveText('5');
  await expect(page.getByText('Nobody has scored here yet')).toBeVisible();
});

test('every screen fits without sideways scrolling', async ({ page }) => {
  const expectFits = async () => {
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
  };
  // A reload must still open at the top
  await page.reload();
  await expect(page.getByRole('button', { name: 'Start game' })).toBeFocused();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await expectFits();
  await expect(page.getByRole('button', { name: 'Start game' })).toBeInViewport({ ratio: 1 });
  await useThreeNumbers(page);
  await start(page);
  await expect(page.locator('#answer-input')).toBeVisible({ timeout: 10000 });
  await expectFits();
  // The whole keypad has to be reachable without scrolling
  await expect(page.getByRole('button', { name: 'Submit answer' })).toBeInViewport({ ratio: 1 });
  await expect(page.locator('#answer-input')).toBeInViewport({ ratio: 1 });
});

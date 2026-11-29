import { expect, test } from '@playwright/test';
import { ensureAuthenticated } from './testCredentials';

/**
 * payroll.spec.ts — Flujos de personal y planillas en ORIGEN ERP
 *
 * Verifica la sección 'Personal & IGSS' y sub-secciones de cuadrillas y asistencia.
 * La visibilidad de la sección personal depende del rol del usuario; usa la cuenta
 * de pruebas definida en las variables E2E.
 *
 * El app es una SPA en '/'. No existe URL '/payroll'.
 * Selectores basados en la vista actual de Personal.
 */

test.describe('Sección Personal & IGSS', () => {
  test.beforeEach(async ({ page }) => {
    await ensureAuthenticated(page);
  });

  test('el tab Personal & IGSS está visible para el administrador', async ({ page }) => {
    // El administrador (owner) siempre ve Personal & IGSS
    await expect(page.getByRole('tab', { name: 'Personal & IGSS' }).first()).toBeVisible({
      timeout: 20_000,
    });
  });

  test('la sección Personal & IGSS carga contenido de cuadrillas al navegar', async ({ page }) => {
    await page.getByRole('tab', { name: 'Personal & IGSS' }).first().click();
    await page.waitForTimeout(2000);

    // Debe aparecer el submenú de cuadrillas de la vista actual de Personal.
    const cuadrillasBtn = page.getByRole('button', { name: /Cuadrillas/ }).first();
    await expect(cuadrillasBtn).toBeVisible({ timeout: 20_000 });
  });

  test('la sub-sección Cuadrillas permite registrar un empleado nuevo', async ({ page }) => {
    await page.getByRole('tab', { name: 'Personal & IGSS' }).first().click();
    await page.waitForTimeout(1500);

    await page
      .getByRole('button', { name: /Cuadrillas/ })
      .first()
      .click();
    await page.waitForTimeout(1000);

    // La acción de alta solo está disponible para el administrador.
    await expect(page.getByRole('button', { name: 'Nuevo Empleado' }).first()).toBeVisible({
      timeout: 20_000,
    });
  });

  test('la sub-sección Planillas Guate está visible en la navegación', async ({ page }) => {
    // Planillas es condicional (canViewPayroll) pero el admin tiene acceso
    const planillasBtn = page.getByRole('tab', { name: 'Planillas Guate' }).first();
    await expect(planillasBtn).toBeVisible({ timeout: 20_000 });
  });
});

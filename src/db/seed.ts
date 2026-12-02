import { seedDatabase } from "./client";

function loadLocalEnv(): void {
  try {
    process.loadEnvFile?.(".env.local");
  } catch {
    try {
      process.loadEnvFile?.(".env");
    } catch {
      // Переменные окружения переданы через систему или CLI
    }
  }
}

async function main(): Promise<void> {
  loadLocalEnv();
  const result = await seedDatabase();
  console.log(
    `[db:seed] Готово (драйвер: ${result.driver}). Настроек сайта: ${result.settingsCount}, услуг в сумах: ${result.servicesCount}, вопросов Q&A: ${result.qaCount}.`
  );
  process.exit(0);
}

main().catch((error) => {
  console.error("[db:seed] Ошибка инициализации базы данных:", error);
  process.exit(1);
});

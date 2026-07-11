-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_activity_log" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "mahasiswaId" TEXT,
    "kelasId" TEXT,
    "tipe" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "activity_log_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "activity_log_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "activity_log_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_activity_log" ("createdAt", "deskripsi", "id", "mahasiswaId", "tipe", "userId") SELECT "createdAt", "deskripsi", "id", "mahasiswaId", "tipe", "userId" FROM "activity_log";
DROP TABLE "activity_log";
ALTER TABLE "new_activity_log" RENAME TO "activity_log";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

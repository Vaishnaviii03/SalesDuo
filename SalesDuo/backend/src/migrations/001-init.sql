CREATE DATABASE IF NOT EXISTS salesduo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE salesduo;

CREATE TABLE IF NOT EXISTS asin (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asin VARCHAR(20) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS optimization (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asin_id INT NOT NULL,
  original_title TEXT,
  original_bullets TEXT,
  original_description TEXT,
  optimized_title TEXT,
  optimized_bullets TEXT,
  optimized_description TEXT,
  suggested_keywords TEXT,
  model_used VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (asin_id) REFERENCES asin(id) ON DELETE CASCADE
);

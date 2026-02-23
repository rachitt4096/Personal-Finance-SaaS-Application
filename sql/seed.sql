INSERT INTO roles (name)
VALUES ('admin'), ('user'), ('auditor')
ON CONFLICT (name) DO NOTHING;

INSERT INTO categories (name, type, is_system)
VALUES
  ('Salary', 'credit', TRUE),
  ('Freelance', 'credit', TRUE),
  ('Groceries', 'debit', TRUE),
  ('Rent', 'debit', TRUE),
  ('Utilities', 'debit', TRUE),
  ('Transportation', 'debit', TRUE),
  ('Entertainment', 'debit', TRUE)
ON CONFLICT (name, type) WHERE user_id IS NULL DO NOTHING;

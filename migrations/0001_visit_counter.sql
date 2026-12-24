CREATE TABLE visit_totals (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  visits INTEGER NOT NULL DEFAULT 0,
  browsers INTEGER NOT NULL DEFAULT 0
);

INSERT INTO visit_totals (id) VALUES (1);

CREATE TABLE visit_browsers (
  id TEXT PRIMARY KEY NOT NULL,
  last_counted INTEGER NOT NULL
);

CREATE INDEX visit_browsers_last_counted ON visit_browsers (last_counted);

CREATE TRIGGER count_new_browser AFTER INSERT ON visit_browsers
BEGIN
  UPDATE visit_totals SET visits = visits + 1, browsers = browsers + 1 WHERE id = 1;
END;

CREATE TRIGGER count_return_visit AFTER UPDATE OF last_counted ON visit_browsers
BEGIN
  UPDATE visit_totals SET visits = visits + 1 WHERE id = 1;
END;

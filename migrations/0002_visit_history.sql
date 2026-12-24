CREATE TABLE visit_history (
  id INTEGER PRIMARY KEY,
  counted_at INTEGER NOT NULL
);

CREATE INDEX visit_history_counted_at ON visit_history (counted_at);

CREATE TABLE visit_history_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  started_at INTEGER NOT NULL
);

INSERT INTO visit_history_settings (id, started_at) VALUES (1, unixepoch('now'));

CREATE TRIGGER log_new_browser_visit AFTER INSERT ON visit_browsers
BEGIN
  INSERT INTO visit_history (counted_at) VALUES (NEW.last_counted);
END;

CREATE TRIGGER log_return_visit AFTER UPDATE OF last_counted ON visit_browsers
BEGIN
  INSERT INTO visit_history (counted_at) VALUES (NEW.last_counted);
END;

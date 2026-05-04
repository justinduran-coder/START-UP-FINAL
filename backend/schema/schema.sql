-- SakaySmart Butuan database schema for SQLite or MySQL

CREATE TABLE landmarks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL
);

CREATE TABLE routes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('jeepney', 'tricycle'))
);

CREATE TABLE route_stops (
  route_id TEXT NOT NULL,
  landmark_id TEXT NOT NULL,
  stop_order INTEGER NOT NULL,
  PRIMARY KEY (route_id, stop_order),
  FOREIGN KEY (route_id) REFERENCES routes(id),
  FOREIGN KEY (landmark_id) REFERENCES landmarks(id)
);

CREATE TABLE fares (
  route_id TEXT PRIMARY KEY,
  base_fare REAL NOT NULL,
  FOREIGN KEY (route_id) REFERENCES routes(id)
);

CREATE TABLE announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT NOT NULL,
  description TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE feedback (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  route_id TEXT,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (route_id) REFERENCES routes(id)
);

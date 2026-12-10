-- Up Migration
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE fields (
    id integer PRIMARY KEY,
    name text NOT NULL,
    crop text NOT NULL,
    geometry geometry(Polygon, 4326) NOT NULL -- Sistema de coordenadas WGS 84
);

CREATE TABLE monitoring_records (
    id uuid PRIMARY KEY,
    field_id integer NOT NULL REFERENCES fields (id),
    pest text NOT NULL CHECK (pest IN ('Chinche', 'Isoca', 'Trips', 'Arañuela', 'Pulgón')),
    count integer NOT NULL CHECK (count BETWEEN 0 AND 50),
    observation text,
    photo bytea,
    photo_type text,
    lat double precision CHECK (lat BETWEEN -90 AND 90), -- 15 dígitos
    lon double precision CHECK (lon BETWEEN -180 AND 180),
    accuracy double precision CHECK (accuracy >= 0),
    recorded_at timestamptz NOT NULL,
    received_at timestamptz NOT NULL DEFAULT now(),
    CHECK ((photo IS NULL) = (photo_type IS NULL)),
    CHECK ((lat IS NULL) = (lon IS NULL) AND (lon IS NULL) = (accuracy IS NULL))
);

CREATE INDEX monitoring_records_field_history_idx
    ON monitoring_records (field_id, recorded_at DESC);

-- Down Migration
DROP TABLE monitoring_records;
DROP TABLE fields;

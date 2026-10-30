CREATE TABLE IF NOT EXISTS system_settings (
    setting_key VARCHAR(100) PRIMARY KEY,
    setting_value TEXT NOT NULL
);

INSERT INTO system_settings (setting_key, setting_value)
VALUES 
    ('apartmentName', 'AquaTrack Smart Living'),
    ('adminEmail', 'admin@aquatrack.com'),
    ('emailAlerts', 'true')
ON CONFLICT (setting_key) DO NOTHING;

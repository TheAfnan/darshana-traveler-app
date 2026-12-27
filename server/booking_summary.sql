-- Report by travel start date. Amounts are demo quotes, never payments.
WITH trips AS (
    SELECT json_extract(data, '$.q.kind') AS category,
           json_extract(data, '$.q.date') AS trip_date,
           json_extract(data, '$.q.count') AS travellers,
           json_extract(data, '$.total') AS amount,
           cancelled
    FROM reservations
)
SELECT category,
       COUNT(*) AS bookings,
       SUM(cancelled) AS cancelled,
       SUM(CASE WHEN cancelled = 0 THEN travellers ELSE 0 END) AS active_travellers,
       SUM(CASE WHEN cancelled = 0 THEN amount ELSE 0 END) AS reserved_value_inr
FROM trips
WHERE (:start IS NULL OR trip_date >= :start)
  AND (:end IS NULL OR trip_date <= :end)
GROUP BY category
ORDER BY category;

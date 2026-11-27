export function findSensor(devices, metric, room) {
  return devices.find((device) =>
    device.type === 'sensor' &&
    device.name.toLowerCase().includes(metric) &&
    (!room || device.room === room),
  )
}

export function parseReading(value) {
  const parsed = Number.parseFloat(String(value ?? ''))
  return Number.isFinite(parsed) ? parsed : null
}

export function getHistory(sensor) {
  if (!Array.isArray(sensor?.history)) {
    return []
  }

  return sensor.history
    .filter((point) =>
      point &&
      (typeof point.timestamp === 'string' || typeof point.timestamp === 'number') &&
      !Number.isNaN(new Date(point.timestamp).getTime()) &&
      parseReading(point.value) !== null,
    )
    .map((point) => ({
      timestamp: point.timestamp,
      value: parseReading(point.value),
    }))
}

export function formatTimestamp(timestamp) {
  if (!timestamp) {
    return 'Timestamp not provided'
  }

  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) {
    return 'Timestamp unavailable'
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function getStatus(device) {
  if (!device.online) {
    return 'offline'
  }
  if (device.type === 'sensor' && (device.humidity > 70 || device.temperature > 30)) {
    return 'warning'
  }
  return 'online'
}

export const tooltipStyle = {
  background: '#0B1120',
  border: '1px solid #263449',
  borderRadius: 12,
}

export const chartDomain = [(min) => Math.floor(min - 1), (max) => Math.ceil(max + 1)]

export function timeAgo(isoString) {
  const seconds = Math.round((Date.now() - new Date(isoString).getTime()) / 1000)

  if (seconds < 60) {
    return 'Just now'
  }
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) {
    return minutes + ' min ago'
  }
  const hours = Math.floor(minutes / 60)
  if (hours < 24) {
    return hours + ' h ago'
  }
  const days = Math.floor(hours / 24)
  return days + ' d ago'
}
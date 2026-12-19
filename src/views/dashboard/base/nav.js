import { ref } from 'vue'

export default ref([
  {
    label: 'Tablas vigiladas',
    to: { name: 'dashboard-tables' },
    icon: 'lucide-table'
  },
  {
    label: 'Scripts profile',
    to: { name: 'dashboard-scripts' },
    icon: 'lucide-code',
  },
  {
    label: 'SMS profile',
    to: { name: 'dashboard-sms' },
    icon: 'lucide-message-square-more'
  }
])

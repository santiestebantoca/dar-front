import { ref } from 'vue'

export default ref([
  {
    label: 'Usuarios',
    to: { name: 'admin-users' },
    icon: 'lucide-users'
  },
  {
    label: 'Destinatarios',
    to: { name: 'admin-destinatarios' },
    icon: 'lucide-send',
  },
  {
    label: 'Zonas',
    to: { name: 'admin-zonas' },
    icon: 'lucide-puzzle'
  }
])

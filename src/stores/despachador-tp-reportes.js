import axios from './axios'
import { tidy, mutate } from '@tidyjs/tidy'
import { ref, computed, reactive } from 'vue'
import { defineStore } from 'pinia'
import { prettyAge } from '@/assets/dar'
import usePagination from '../use/usePagination'

const useDespachos = defineStore('tp-despachos', () => {
  const fails = ref([]) // list of failed dispatch attempts
  function setFails(data) {
    fails.value.push(data)
  }
  function get(params) {
    return axios
      .get('/tp/despachado', { params })
      .then(res =>
        tidy(
          (res.data || []),
          mutate({ prettyAge: d => prettyAge(d.days) }),
          mutate({ buzonOff: d => d.fechas[d.fechas.length - 1].buzon_deshabilitado })
        ))
      .catch(() => { })
  }
  function put(params) {
    return axios
      .put('/tp/despachado', params)
      .catch(() => { })
  }
  function post(data) {
    return axios
      .post('/tp/despachado', data)
      .then(res => {
        if (res.data !== '1') setFails({ ...data, time: Date.now() })
        return res.data
      })
  }
  return { fails, get, put, post }
})

export default defineStore('tp-reportes', () => {
  const status = ref({
    loaded: false,
    loading: false,
    updated: false,
  })
  const despachos = useDespachos()
  const data_ = ref(null) // data from server API
  const showAll = ref(true) // special filter
  const search = ref(false) // special filter
  const count = ref({ all: 0, dispatched: 0, notDispatched: 0 })
  const update = ref(0)
  const orderObj = ref({ field: 'id', direction: 'asc' })
  const page = reactive(usePagination(20))
  const areaId = ref(null)
  const orderMap = { alarma: 'codigos_de_alarma' }
  function setData(_data) {
    data_.value = _data.data.map(d => ({
      id: d[0],
      identificativo: d[1],
      numero_telefonico: d[2],
      modelo: d[3],
      categoria: d[4],
      cerradura: d[5],
      codigos_de_alarma: d[6],
      estados_pendientes: d[7],
      tiempo: d[8],
      direccion: d[9],
      soporte: d[10],
      fecha_averia_sigetp: d[11],
      zona: d[12],
      piezas: d[13],
      despachado: d[14]
    }))
    const counts = _data.counts || {}
    count.value.all = counts.all !== undefined ? counts.all : data_.value.length
    count.value.notDispatched = counts.notDispatched !== undefined
      ? counts.notDispatched
      : data_.value.filter(d => !(d.despachado > 0)).length
    count.value.dispatched = count.value.all - count.value.notDispatched
    page.total = _data.total !== undefined ? _data.total : data_.value.length
    update.value++
  }
  function get(area_id) {
    if (area_id !== undefined) areaId.value = area_id
    status.value.loading = true
    const params = { area_id: areaId.value, limit: page.range }
    if (orderObj.value.field) {
      params.order = orderMap[orderObj.value.field] || orderObj.value.field
      params.direction = orderObj.value.direction
    }
    if (search.value) {
      const field = search.value.field
      params.search_field = field
      params.search_value = search.value.value
    }
    if (!showAll.value) params.dispatched = 0
    return axios
      .get('/tp/reportes', { params })
      .then(res => {
        setData(res.data)
        status.value.loaded = true
        status.value.updated = Date.now()
      })
      .catch(() => { })
      .finally(() => status.value.loading = false)
  }
  const data = computed(() => data_.value || [])
  return { data, status, showAll, search, count, update, orderObj, page, get, despachos }
})

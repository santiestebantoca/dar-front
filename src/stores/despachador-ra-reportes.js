import axios from './axios'
import { tidy, mutate } from '@tidyjs/tidy'
import { ref, computed, reactive } from 'vue'
import { defineStore } from 'pinia'
import { prettyAge } from '@/assets/dar'
import usePagination from '../use/usePagination'

const useDespachos = defineStore('ra-despachos', () => {
  const fails = ref([]) // list of failed dispatch attempts
  function setFails(data) {
    fails.value.push(data)
  }
  function get(params) {
    return axios
      .get('/ra/despachado', { params })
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
      .put('/ra/despachado', params)
      .catch(() => { })
  }
  function post(data) {
    return axios
      .post('/ra/despachado', data)
      .then(res => {
        if (res.data !== '1') setFails({ ...data, time: Date.now() })
        return res.data
      })
  }
  return { fails, get, put, post }
})

export default defineStore('ra-reportes', () => {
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
  const orderObj = ref({ field: 'folio', direction: 'desc' })
  const page = reactive(usePagination(20))
  const areaId = ref(null)
  function setData(_data) {
    data_.value = _data.data.map(d => ({
      folio: d[0],
      telefono: d[1],
      nombre: d[2],
      direccion: d[3],
      cl: d[4],
      cableP: d[5],
      parP: d[6],
      terminalP: d[7],
      direcciontP: d[8],
      cableS: d[9],
      parS: d[10],
      terminalS: d[11],
      direcciontS: d[12],
      inicio: d[13],
      fin: d[14],
      problema: d[15],
      prueba: d[16],
      grupo: d[17],
      demorat: d[18],
      observacion: d[19],
      telfloca: d[20],
      nombpta: d[21],
      iddt: d[22],
      zona: d[23],
      clave: d[24],
      tiposerv: d[25],
      despachado: d[26],
      equipo: d[27],
      categcli: d[28]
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
      params.order = orderObj.value.field
      params.direction = orderObj.value.direction
    }
    if (search.value) {
      const field = search.value.field
      const op = field.match(/(==|>=|<=)$/)
      if (op) {
        params.search_field = field.slice(0, -2)
        params.search_op = op[1]
      } else {
        params.search_field = field
      }
      params.search_value = search.value.value
    }
    if (!showAll.value) params.dispatched = 0
    return axios
      .get('/ra/reportes', { params })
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

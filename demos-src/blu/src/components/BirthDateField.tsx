import dayjs, { type Dayjs } from 'dayjs'
import 'dayjs/locale/es'
import InputAdornment from '@mui/material/InputAdornment'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { esES } from '@mui/x-date-pickers/locales'
import CakeOutlinedIcon from '@mui/icons-material/CakeOutlined'

dayjs.locale('es')

const MIN = dayjs('1900-01-01')

/**
 * Selector de fecha de cumpleaños con calendario propio (reemplaza al del navegador).
 * Abre primero el año, para llegar rapido a una fecha de nacimiento. El valor es texto AAAA-MM-DD.
 */
export default function BirthDateField({
  id,
  label,
  value,
  onChange,
  error,
  helperText,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: boolean
  helperText?: string
}) {
  const date = value ? dayjs(value) : null

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es" localeText={esES.components.MuiLocalizationProvider.defaultProps.localeText}>
      <DatePicker
        label={label}
        value={date}
        onChange={(v: Dayjs | null) => onChange(v && v.isValid() ? v.format('YYYY-MM-DD') : '')}
        format="DD/MM/YYYY"
        views={['year', 'month', 'day']}
        openTo="year"
        maxDate={dayjs()}
        minDate={MIN}
        yearsOrder="desc"
        slotProps={{
          textField: {
            id,
            fullWidth: true,
            error,
            helperText,
            slotProps: {
              inputLabel: { shrink: true },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <CakeOutlinedIcon fontSize="small" />
                  </InputAdornment>
                ),
              },
            },
          },
          // Calendario con el estilo de BLU: esquinas redondeadas, sombra suave y borde celeste.
          desktopPaper: {
            sx: {
              borderRadius: 4,
              border: '2px solid #A9C9E8',
              boxShadow: '0 18px 44px -10px rgba(31,74,120,.4)',
              mt: 0.5,
              '& .MuiPickersCalendarHeader-label': { fontFamily: '"Fraunces", serif', fontWeight: 700, fontSize: '1.05rem', color: '#1f4a78', textTransform: 'capitalize' },
              '& .MuiDayCalendar-weekDayLabel': { color: '#4a8ac8', fontWeight: 700 },
              '& .MuiPickersDay-root': { fontWeight: 600, borderRadius: '50%' },
              '& .MuiPickersDay-root.Mui-selected': { bgcolor: '#4a8ac8', color: '#fff' },
              '& .MuiPickersDay-today:not(.Mui-selected)': { borderColor: '#E8A0B5', borderWidth: 2 },
              '& .MuiYearCalendar-root .Mui-selected, & .MuiMonthCalendar-root .Mui-selected': { bgcolor: '#4a8ac8', color: '#fff' },
              '& .MuiPickersLayout-actionBar .MuiButton-root': { textTransform: 'none', fontWeight: 700 },
            },
          },
          mobilePaper: { sx: { borderRadius: 4 } },
          actionBar: { actions: ['clear', 'today'] },
        }}
      />
    </LocalizationProvider>
  )
}

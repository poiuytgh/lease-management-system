import dayjs from "dayjs"
import "dayjs/locale/th"
import timezone from "dayjs/plugin/timezone"
import utc from "dayjs/plugin/utc"
import buddhistEra from "dayjs/plugin/buddhistEra"

dayjs.extend(utc)
dayjs.extend(timezone)
dayjs.extend(buddhistEra)
dayjs.locale("th")
dayjs.tz.setDefault("Asia/Bangkok")

export default dayjs
export { dayjs }

export const formatDate = (date: Date | string) => {
  return dayjs(date).tz("Asia/Bangkok").format("DD/MM/YYYY")
}

export const formatDateTime = (date: Date | string) => {
  return dayjs(date).tz("Asia/Bangkok").format("DD/MM/YYYY HH:mm")
}

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
  }).format(amount)
}

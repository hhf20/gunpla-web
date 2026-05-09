import AdminLoginClient from './page.client'

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>
}) {
  const params = await searchParams
  return <AdminLoginClient redirect={params.redirect || '/admin'} />
}

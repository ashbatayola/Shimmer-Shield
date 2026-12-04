//reusable header. each page passes a title and subtitle 
function PageHead({ title, subtitle }) {
  return (
    <div className="-mx-4 mb-5 bg-blush px-4 py-3.5 sm:px-6 sm:py-5">
      <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
      <p className="mt-1">{subtitle}</p>
    </div>
  )
}

export default PageHead
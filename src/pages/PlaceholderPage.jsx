function PlaceholderPage({ pageName }) {
  return (
    <div className="content-wrap">
      <section className="page-heading" aria-labelledby="page-title">
        <h1 id="page-title">This page is {pageName}</h1>
      </section>
    </div>
  );
}

export default PlaceholderPage;

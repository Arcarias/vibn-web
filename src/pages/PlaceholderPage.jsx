function PlaceholderPage({ pageName }) {
  // TODO: Replace this generic view with a page-specific experience and its required backend data.
  return (
    <div className="content-wrap">
      <section className="page-heading" aria-labelledby="page-title">
        <h1 id="page-title">This page is {pageName}</h1>
      </section>
    </div>
  );
}

export default PlaceholderPage;

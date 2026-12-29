exports.get404 = (req, res, next) => {
    res.status(404).render("404", { pageTitle: "Not Found", path: "/", isAuthenticated: req.session.isLoggedIn });
}

// Central error handler: every next(err) in the controllers ends up here.
exports.get500 = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }
    const isAuthenticated = !!(req.session && req.session.isLoggedIn);

    // A malformed id such as /products/abc: treat it as "not found".
    if (err.name === "CastError") {
        return res.status(404).render("404", { pageTitle: "Not Found", path: "/", isAuthenticated: isAuthenticated });
    }

    const statusCode = err.code === "EBADCSRFTOKEN" ? 403 : (err.statusCode || err.status || 500);
    console.error(err);
    res.status(statusCode).render("500", {
        pageTitle: statusCode === 403 ? "Form Expired" : "Error",
        path: "/",
        isAuthenticated: isAuthenticated,
        statusCode: statusCode,
        message: statusCode === 403
            ? "This form has expired. Go back, reload the page and try again."
            : "Something went wrong on our side. Please try again in a moment.",
    });
}
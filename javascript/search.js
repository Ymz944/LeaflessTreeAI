document.addEventListener("DOMContentLoaded", function () {
    const searchInput = document.querySelector("#search-input");
    const searchButton = document.querySelector("#search-button");

    function searchReset() {
        for (const elt of document.querySelectorAll(".search-hidden")) {
            elt.classList.remove("search-hidden");
        }
    }

    function searchFilter(val) {
        if (val === "") {
            searchReset();
            return;
        }

        val = val.toLowerCase();

        for (const elt of document.querySelectorAll(".history-item")) {
            const text = elt.textContent.toLowerCase();
            if (text.includes(val)) {
                elt.classList.remove("search-hidden");
            } else {
                elt.classList.add("search-hidden");
            }
        }
    }

    searchInput.addEventListener("input", function () {
        const val = searchInput.value.trim();
        searchFilter(val);
    });

    window.addEventListener("load", searchReset);
})
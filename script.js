document.addEventListener("DOMContentLoaded", () => {
    //get shopping cart from storage
    let shoppingCart = JSON.parse(localStorage.getItem("cart"));
    if (!shoppingCart) {
        shoppingCart = []
    }
    updateCartTotal();
    //get product data
    (async function getProducts() {
        let products = JSON.parse(localStorage.getItem("products"))
        if (!products) {
            try {
                const resp = await fetch("https://dummyjson.com/products?limit=100")
                if (resp.ok) {
                    const data = await resp.json()
                    products = data.products
                    localStorage.setItem("products", JSON.stringify(products))
                } else {
                    throw new Error("fetch failed")
                }
            } catch(err) {
                console.error(err)
                return
            }
        }
        setupFilters(products)
        setupBrowseListeners()
        setupProductListeners(products)
        setupCartListeners()
        setupAbout()
        renderBrowse(products)
        renderCategory(products)
    })();

    function setupFilters(products) {
        const nameFilter = document.querySelector("#nameFilter")
        const categoryFilter = document.querySelector("#categoryFilter")
        const ratingFilter = document.querySelector("#ratingFilter")
        const priceFilter = document.querySelector("#priceFilter")
        const sort = document.querySelector("#sort")

        //populate category options
        const categorySelect = categoryFilter.querySelector("select")
        const categories = new Set()
        for (let prod of products) {
            categories.add(prod.category)
        }
        for (let category of categories) {
            const option = document.createElement("option")
            option.textContent = category
            categorySelect.appendChild(option)
        }

        //add listeners to filters
        nameFilter.querySelector("input").addEventListener("input", () => renderBrowse(products))
        categoryFilter.querySelector("select").addEventListener("change", () => renderBrowse(products))
        ratingFilter.querySelector("select").addEventListener("change", () => renderBrowse(products))
        priceFilter.querySelector("#underPrice").addEventListener("input", () => renderBrowse(products))
        priceFilter.querySelector("#overPrice").addEventListener("input", () => renderBrowse(products))
        sort.querySelector("select").addEventListener("change", () => renderBrowse(products))

        document.querySelector("#clearAll").addEventListener("click", () => clearAllFilters(products))
    }

    function setupBrowseListeners() {
        //add listeners to accordion control
        document.querySelector("#nameFilter .toggleVis").addEventListener("click", () => toggleAccordion("#nameFilter input"))
        document.querySelector("#categoryFilter .toggleVis").addEventListener("click", () => toggleAccordion("#categoryFilter select"))
        document.querySelector("#ratingFilter .toggleVis").addEventListener("click", () => toggleAccordion("#ratingFilter select"))
        document.querySelector("#priceFilter .toggleVis").addEventListener("click", () => toggleAccordion("#overUnderPrice"))
    }

    function setupProductListeners(products) {
        //add listener for add to cart
        document.querySelector("#addToCart button").addEventListener("click", () => {
            const product = JSON.parse(document.querySelector("#singleProduct").dataset.product)
            const quantity = document.querySelector("#addToCart input").value
            addToCart(product, quantity)
        })

        //listener for breadcrumb category 
        document.querySelector("#breadcrumbCat").addEventListener("click", () => {
            const product = JSON.parse(document.querySelector("#singleProduct").dataset.product)
            browseCategory(product.category, products)
        })

        //add accordion controls
        document.querySelector("#specifications .toggleVis").addEventListener("click", () => toggleAccordion("#specifications div"))
        document.querySelector("#reviews .toggleVis").addEventListener("click", () => toggleAccordion("#reviews ul"))
    }

    function toggleAccordion(elementQuerry) {
        document.querySelector(elementQuerry).classList.toggle("hidden")
    }

    function setupCartListeners() {
        document.querySelector("#shippingMethod").addEventListener("change", renderCart)
        document.querySelector("#destination").addEventListener("change", renderCart)
        document.querySelector("#checkout").addEventListener("click", () => {
            shoppingCart.length = 0
            updateCartTotal()
            renderCart()
            viewChange(homeView)
            localStorage.setItem("cart", JSON.stringify(shoppingCart))
        })
    }
    function setupAbout() {
        const dialog = document.querySelector("dialog")
        document.querySelector(".aboutSwitcher").addEventListener("click", () => dialog.showModal())
        document.querySelector("#closeAbout").addEventListener("click", () => dialog.close())
    }

    function clearAllFilters(products) {
        document.querySelector("#nameFilter input").value = ""
        document.querySelector("#categoryFilter select").value = ""
        document.querySelector("#ratingFilter select").value = ""
        document.querySelector("#underPrice").value = ""
        document.querySelector("#overPrice").value = ""
        renderBrowse(products)
    }

    function renderBrowse(allProducts) {
        const productList = document.querySelector("#productList")
        productList.innerHTML=""
        const tmpProductCard = document.querySelector("#tmpProductCard")
        const products = getFilteredProducts(allProducts)
        populateFilterList(allProducts)

        if (products.length == 0) {
            productList.textContent = "No products found."
            return
        }

        for (let prod of products) {
            //make clone of template
            const clone = tmpProductCard.content.cloneNode(true)
            //modify clone into new product card
            clone.querySelector("img").setAttribute("src", prod.thumbnail)
            clone.querySelector(".title").textContent = prod.title
            clone.querySelector(".price").textContent = "$" + prod.price.toFixed(2)
            //add new product card to list
            const card = clone.firstElementChild
            card.addEventListener("click", () => viewProduct(prod))
            card.querySelector("button").addEventListener("click", (e) => {
                e.stopPropagation()
                addToCart(prod, 1)
            })
            productList.appendChild(card)
        }
    }

    function getFilteredProducts(allProducts) {
        let products = allProducts
        const name = document.querySelector("#nameFilter input").value
        const category = document.querySelector("#categoryFilter select").value
        const rating = document.querySelector("#ratingFilter select").value
        const upperBoundPrice = document.querySelector("#underPrice").value
        const lowerBoundPrice = document.querySelector("#overPrice").value
        const sort = document.querySelector("#sort select").value

        //filter product list
        if (name) {
            products = products.filter(p =>
                p.title.trim().toLowerCase().includes(name.trim().toLowerCase())
            )
        }
        if (category) {
            products = products.filter(p =>
                p.category === category
            )
        }
        if (rating) {
            products = products.filter(p =>
                p.rating >= rating
            )
        }
        if (upperBoundPrice) {
            products = products.filter(p =>
                p.price <= upperBoundPrice
            )
        }
        if (lowerBoundPrice) {
            products = products.filter(p =>
                p.price >= lowerBoundPrice
            )
        }

        //sort and return product list
        return products.sort((a, b) => {
            if (sort == "Product Name") {
                return a.title.localeCompare(b.title)
            }

            if (sort == "Price") {
                return a.price - b.price
            }

            if (sort == "Category") {
                return a.category.localeCompare(b.category)
            }
        })
    }

    function populateFilterList(products) {
        const filterList = document.querySelector("#filterList")
        filterList.innerHTML= ""

        const name = document.querySelector("#nameFilter input")
        const category = document.querySelector("#categoryFilter select")
        const rating = document.querySelector("#ratingFilter select")
        const upperBoundPrice = document.querySelector("#underPrice")
        const lowerBoundPrice = document.querySelector("#overPrice")

        //make filter button only if filter active
        if (name.value) {
            createFilterBtn("", name, products)
        }
        if (category.value) {
            createFilterBtn("", category, products)
        }
        if (rating.value) {
            createFilterBtn("Rating over ", rating, products)
        }
        if (upperBoundPrice.value) {
            createFilterBtn("Under $", upperBoundPrice, products)
        }
        if (lowerBoundPrice.value) {
            createFilterBtn("Over $", lowerBoundPrice, products)
        }
    }

    function createFilterBtn(string, filter, products) {
        const filterList = document.querySelector("#filterList")
        const tmpFilterBtn = document.querySelector("#tmpFilterBtn")

        //make clone of template
        const clone = tmpFilterBtn.content.cloneNode(true)
        //modify clone into new filter button
        clone.querySelector("button").textContent = string + filter.value + " X"
        //add new category card to list
        const btn = clone.firstElementChild
        btn.addEventListener("click", () => {
            //remove filter
            filter.value =""
            renderBrowse(products)
        })
        filterList.appendChild(btn)
    }

    function renderCategory(products) {
        const categories = new Set()

        for (let prod of products) {
            categories.add(prod.category)
        }

        const categoryList = document.querySelector("#categoryList")
        categoryList.innerHTML=""
        const tmpCategoryCard = document.querySelector("#tmpCategoryCard")

        for (let category of categories) {
            //make clone of template
            const clone = tmpCategoryCard.content.cloneNode(true)
            //modify clone into new category card
            const prod = products.find(p => p.category === category)
            const categoryImage = prod.thumbnail
            clone.querySelector("img").setAttribute("src", categoryImage)
            clone.querySelector("p").textContent = category
            //add new category card to list
            const card = clone.firstElementChild
            card.addEventListener("click", () => browseCategory(category, products))
            categoryList.appendChild(card)
        }
    }

    function renderProduct(product) {
        //add product as data to view for add to cart to use
        document.querySelector("#singleProduct").dataset.product = JSON.stringify(product)

        //reset quantity box
        document.querySelector("#addToCart input").value = ""

        //set breadcrumb text
        document.querySelector("#breadcrumbCat").textContent = product.category
        document.querySelector("#breadcrumbTitle").textContent = product.title

        //set product info
        document.querySelector("#prodImg").setAttribute("src", product.images[0])
        document.querySelector("#prodTitle").textContent = product.title 
        document.querySelector("#prodPrice").textContent = "$" + product.price.toFixed(2)
        document.querySelector("#prodSKU").textContent = product.sku
        //todo replace with function to make number of stars
        document.querySelector("#prodRating").textContent = "Rating: " + product.rating
        document.querySelector("#prodStock").textContent = product.availabilityStatus
        document.querySelector("#prodDesc").textContent = product.description

        makeTags(product)

        //set specifications
        document.querySelector("#weight").textContent = product.weight + "kg" 
        document.querySelector("#dimensions").textContent = "Width: " + product.dimensions.width + " cm X " +
            "Height: " + product.dimensions.height + " cm X " + "Depth: " + product.dimensions.depth + " cm"
        document.querySelector("#warranty").textContent = product.warrantyInformation
        document.querySelector("#shippingInfo").textContent = product.shippingInformation
        document.querySelector("#returnPolicy").textContent = product.returnPolicy

        makeReviews(product)
    }

    function makeTags(product) {
        const tagList = document.querySelector("#prodTags")
        const tmpTag = document.querySelector("#tmpTag")
        tagList.innerHTML = ""
        for (let tag of product.tags) {
            //make clone of template
            const clone = tmpTag.content.cloneNode(true)
            //modify clone into new tag
            clone.querySelector("span").textContent = tag
            //add new category card to list
            const tagElement = clone.firstElementChild
            tagList.appendChild(tagElement)
        }
    }

    function makeReviews(product) {
        const reviewList = document.querySelector("#reviewList")
        const tmpReview = document.querySelector("#tmpReview")
        reviewList.innerHTML = ""
        for (let review of product.reviews) {
            //make clone of template
            const clone = tmpReview.content.cloneNode(true)
            //modify clone into new review
            clone.querySelector(".rating").textContent = "Rating: " + review.rating
            clone.querySelector(".name").textContent = review.reviewerName
            clone.querySelector(".date").textContent = review.date.slice(0, 10)
            clone.querySelector(".comment").textContent = review.comment
            //add new review to list
            const reviewElement = clone.firstElementChild
            reviewList.appendChild(reviewElement)
        }
    }

    function addToCart(product, quantity) {
        quantity = Number(quantity)
        if (!Number.isInteger(quantity) || quantity < 1) {
            quantity = 1
        }
        
        const item = shoppingCart.find(i => i.product.title == product.title)

        if (item) {
            item.quantity += Number(quantity)
        } else {
            shoppingCart.push({
                product: product,
                quantity: Number(quantity)
            })
        }
        updateCartTotal()
        localStorage.setItem("cart", JSON.stringify(shoppingCart))
        toastHandler((quantity +" of "+ product.title + " Added To Cart"))
    }

    function removeFromCart(product) {
        const index = shoppingCart.findIndex(i => i.product.title == product.title)

        if (index != -1) {
            shoppingCart.splice(index, 1)
        }
        updateCartTotal()
        renderCart()
        localStorage.setItem("cart", JSON.stringify(shoppingCart))
    }

    function updateCartTotal() {
        let total = 0
        for (let item of shoppingCart) {
            total += Number(item.quantity)
        }
        document.querySelector(".cartSwitcher span").textContent = total
    }

    function renderCart() {
        if (shoppingCart.length == 0 ) {
            const emptyCartMsg = document.createElement("p")
            emptyCartMsg.textContent = "No items in cart"
            document.querySelector("#itemList").innerHTML = ""
            document.querySelector("#itemList").appendChild(emptyCartMsg)

            document.querySelector("#shippingMethod").disabled = true
            document.querySelector("#destination").disabled = true
            document.querySelector("#checkout").disabled = true
        } else {
            makeItemList()
            document.querySelector("#shippingMethod").disabled = false
            document.querySelector("#destination").disabled = false
            document.querySelector("#checkout").disabled = false
        }

        //calculate summary
        let merchandise = 0
        let quantity = 0
        for (let item of shoppingCart) {
            merchandise += item.product.price * item.quantity
            quantity += item.quantity
        }
        const costs = getCosts(merchandise)
        const shippingCost = costs.shipping * quantity

        document.querySelector("#merchandise").textContent = "$"  + merchandise.toFixed(2)
        document.querySelector("#shipping").textContent = "$" + shippingCost.toFixed(2)
        document.querySelector("#tax").textContent = "$" + costs.tax.toFixed(2)
        document.querySelector("#total").textContent = "$" + (merchandise + costs.tax + shippingCost).toFixed(2)
    }

    function getCosts(merchandise) {
        const costs = {}
        const shipping = document.querySelector("#shippingMethod").value
        const destination = document.querySelector("#destination").value
        if (destination == "Canada") {
            costs.tax = merchandise * 0.05
        } else {
            costs.tax = 0
        }

        if (merchandise == 0 || merchandise > 500) {
            costs.shipping = 0
            return costs
        }
        if (shipping == "Standard") {
            if (destination == "Canada") {
                costs.shipping = 10
                return costs
            }
            if (destination == "United States") {
                costs.shipping = 15
                return costs
            }
            costs.shipping = 20
            return costs
        }
        if (shipping == "Express") {
            if (destination == "International") {
                costs.shipping = 30
                return costs
            }
            costs.shipping = 25
            return costs
        }
        if (destination == "Canada") {
                costs.shipping = 25
                return costs
            }
            costs.shipping = 50
            return costs
    }

    function makeItemList() {
        const itemList = document.querySelector("#itemList")
        const tmpItem = document.querySelector("#tmpItem")
        itemList.innerHTML = ""
        for (let item of shoppingCart) {
            //make clone of template
            const clone = tmpItem.content.cloneNode(true)
            //modify clone into new item
            clone.querySelector("button").addEventListener("click", () => removeFromCart(item.product))
            clone.querySelector("img").setAttribute("src", item.product.thumbnail)
            clone.querySelector(".title").textContent = item.product.title
            clone.querySelector(".price").textContent = "$" + item.product.price.toFixed(2)
            clone.querySelector(".quantity").textContent = item.quantity
            clone.querySelector(".subtotal").textContent = "$" + (item.product.price * item.quantity).toFixed(2)
            //add new item to list
            const itemElement = clone.firstElementChild
            itemList.appendChild(itemElement)
        }
    }

    //handle view switching
    const homeView = document.querySelector("#home")
    const browseView = document.querySelector("#browse")
    const categoryView = document.querySelector("#category")
    const cartView = document.querySelector("#cart")
    const singleProductView = document.querySelector("#singleProduct")

    document.querySelectorAll(".homeSwitcher").forEach(element => element.addEventListener("click", () => viewChange(homeView)))
    document.querySelectorAll(".browseSwitcher").forEach(element => element.addEventListener("click", () => viewChange(browseView)))
    document.querySelectorAll(".categorySwitcher").forEach(element => element.addEventListener("click", () => viewChange(categoryView)))
    document.querySelectorAll(".cartSwitcher").forEach(element => element.addEventListener("click", () => viewCart()))

    function viewChange(selected) {
        //hide all views
        homeView.classList.add("hidden")
        browseView.classList.add("hidden")
        categoryView.classList.add("hidden")
        cartView.classList.add("hidden")
        singleProductView.classList.add("hidden")
        
        //show selected view
        selected.classList.remove("hidden")
    }

    function viewProduct(product) {
        viewChange(singleProductView)
        renderProduct(product)
    }

    function browseCategory(category, products) {
        viewChange(browseView)
        clearAllFilters(products)
        document.querySelector("#categoryFilter select").value = category
        renderBrowse(products)
    }

    function viewCart() {
        viewChange(cartView)
        renderCart()
    }

    function toastHandler(message) { 
    const bar = document.querySelector("#toast"); 
    bar.classList.remove("hidden") 
    bar.textContent = message; 
       // hide toast after four seconds 
    setTimeout(() => { 
        bar.classList.add("hidden") 
    },4000); 
    }
});
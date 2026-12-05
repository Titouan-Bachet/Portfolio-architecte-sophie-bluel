// Récupérer les travaux depuis l'API
async function getWorks() {
    const reponseServeur = await fetch("http://localhost:5678/api/works");
    const works = await reponseServeur.json();
    return works;
}

// Récupérer les catégories depuis l'API
async function getCategories() {
    const responseCategories = await fetch("http://localhost:5678/api/categories");
    const categories = await responseCategories.json();
    return categories;
}


// Créer la figure d'un travail pour la galerie principale
function creerFigureGalerie(travail) {

    const figure = document.createElement("figure");
    figure.dataset.id = travail.id;

    const img = document.createElement("img");
    img.src = travail.imageUrl;
    img.alt = travail.title;

    const figcaption = document.createElement("figcaption");
    figcaption.textContent = travail.title;

    figure.appendChild(img);
    figure.appendChild(figcaption);

    return figure;

}

// Afficher les travaux dans la galerie principale
function displayWorks(travauxAAfficher) {
    const gallery = document.querySelector(".gallery");
    gallery.innerHTML = "";

    for (const travail of travauxAAfficher) {
        const figure = creerFigureGalerie(travail);
        gallery.appendChild(figure);
    }
}

// Créer la figure d'un travail pour la modale, avec son bouton de suppression
function creerFigureModale(travail, travauxModale) {
    const figure = document.createElement("figure");

    const img = document.createElement("img");
    img.src = travail.imageUrl;
    img.alt = travail.title;

    const boutonSupprimer = document.createElement("button");
    boutonSupprimer.classList.add("bouton-supprimer");
    boutonSupprimer.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
    boutonSupprimer.addEventListener("click", async function () {
        const token = localStorage.getItem("token");
        const suppression = await fetch("http://localhost:5678/api/works/" + travail.id, {
            method: "DELETE",
            headers: { Authorization: "Bearer " + token },
        });

        if (suppression.ok) {
            figure.remove();
            const figureGalerie = document.querySelector('.gallery figure[data-id="' + travail.id + '"]');
            figureGalerie.remove();
            const position = travauxModale.findIndex(function (element) {
                return element.id === travail.id;
            });
            travauxModale.splice(position, 1);
        }

    });

    figure.appendChild(img);
    figure.appendChild(boutonSupprimer);

    return figure;
}

// Afficher les travaux dans la galerie de la modale
function displayModaleWorks(travauxModale) {
    const galerieModale = document.querySelector(".modale-galerie");
    galerieModale.innerHTML = "";

    for (const travail of travauxModale) {
        const figure = creerFigureModale(travail, travauxModale);
        galerieModale.appendChild(figure);
    }
}

// Remplir la liste des catégories du formulaire d'ajout
function displayCategoriesModale(listeCategories) {
    const selectCategorie = document.querySelector("#categorie");

    for (const categorie of listeCategories) {
        const option = document.createElement("option");
        option.value = categorie.id;
        option.textContent = categorie.name;
        selectCategorie.appendChild(option);
    }
}

// Afficher l'aperçu de l'image choisie dans le formulaire d'ajout
function gererPreview() {
    const ajoutImage = document.querySelector("#image");
    ajoutImage.addEventListener("change", function () {
        const preview = document.querySelector(".preview-image");
        const icone = document.querySelector(".zone-ajout-image i");
        const texte = document.querySelector(".zone-ajout-image p");
        const bouton = document.querySelector(".bouton-ajout-image");
        icone.classList.add("cache");
        texte.classList.add("cache");
        bouton.classList.add("cache");
        preview.src = URL.createObjectURL(ajoutImage.files[0]);
        preview.classList.remove("cache");

    });
}

// Remettre le formulaire d'ajout à zéro
function viderFormulaire() {
    const formulaire = document.querySelector(".modale-formulaire");
    const preview = document.querySelector(".preview-image");
    const icone = document.querySelector(".zone-ajout-image i");
    const texte = document.querySelector(".zone-ajout-image p");
    const bouton = document.querySelector(".bouton-ajout-image");
    const boutonValider = document.querySelector('.modale-formulaire input[type="submit"]');
    const messageErreur = document.querySelector(".erreur-ajout");

    formulaire.reset();
    preview.classList.add("cache");
    icone.classList.remove("cache");
    texte.classList.remove("cache");
    bouton.classList.remove("cache");
    boutonValider.classList.remove("actif");
    messageErreur.textContent = "";
    messageErreur.classList.remove("succes");
}

// Vérifier le formulaire d'ajout et envoyer le nouveau projet à l'API
function gererFormulaireAjout(travaux) {
    const formulaire = document.querySelector(".modale-formulaire");
    const image = document.querySelector("#image");
    const titre = document.querySelector("#titre");
    const categorie = document.querySelector("#categorie");
    const messageErreur = document.querySelector(".erreur-ajout");
    const boutonValider = document.querySelector('.modale-formulaire input[type="submit"]');

    formulaire.addEventListener("input", function () {
        messageErreur.textContent = "";
        messageErreur.classList.remove("succes");
        if (image.files[0] === undefined || titre.value.trim() === "" || categorie.value === "") {
            boutonValider.classList.remove("actif");
        } else {
            boutonValider.classList.add("actif");
        }
    });

    formulaire.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (image.files[0] === undefined || titre.value.trim() === "" || categorie.value === "") {
            messageErreur.textContent = "Veuillez remplir tous les champs";
            messageErreur.classList.remove("succes");
        } else if ((image.files[0].type !== "image/png" && image.files[0].type !== "image/jpeg") || image.files[0].size > 4 * 1024 * 1024) {
            messageErreur.textContent = "L'image doit être au format jpg ou png, et faire 4 Mo maximum";
            messageErreur.classList.remove("succes");
        } else {
            messageErreur.textContent = "";
            const ajoutTravail = new FormData();
            ajoutTravail.append("image", image.files[0]);
            ajoutTravail.append("title", titre.value.trim());
            ajoutTravail.append("category", categorie.value);

            const token = localStorage.getItem("token");

            const reponse = await fetch("http://localhost:5678/api/works", {
                method: "POST",
                headers: { Authorization: "Bearer " + token },
                body: ajoutTravail,
            });

            if (reponse.ok) {
                const nouveauTravail = await reponse.json();
                nouveauTravail.categoryId = Number(nouveauTravail.categoryId);
                travaux.push(nouveauTravail);
                const figureGalerie = creerFigureGalerie(nouveauTravail);
                document.querySelector(".gallery").appendChild(figureGalerie);
                const figureModale = creerFigureModale(nouveauTravail, travaux);
                document.querySelector(".modale-galerie").appendChild(figureModale);
                viderFormulaire();
                messageErreur.textContent = "Projet ajouté avec succès";
                messageErreur.classList.add("succes");
            } else {
                messageErreur.textContent = "Erreur lors de l'ajout du projet";
                messageErreur.classList.remove("succes");
            }
        }
    });
}

// Gérer l'ouverture, la fermeture et les vues de la modale
function gererModale() {
    const overlay = document.querySelector(".modale-overlay");
    const boutonModifier = document.querySelector(".bouton-modifier");
    const boutonFermer = document.querySelector(".modale-fermer");
    const vueGalerie = document.querySelector(".modale-vue-galerie");
    const vueAjout = document.querySelector(".modale-vue-ajout");
    const btnAjoutPhoto = document.querySelector(".modale-bouton-ajouter");
    const btnRetour = document.querySelector(".modale-retour");

    boutonModifier.addEventListener("click", function () {
        overlay.classList.remove("cache");
        vueAjout.classList.add("cache");
        vueGalerie.classList.remove("cache");
        viderFormulaire();
    });
    boutonFermer.addEventListener("click", function () {
        overlay.classList.add("cache");
    });
    overlay.addEventListener("click", function (event) {
        if (event.target === overlay) {
            overlay.classList.add("cache");
        }
    });
    btnAjoutPhoto.addEventListener("click", function () {
        vueGalerie.classList.add("cache");
        vueAjout.classList.remove("cache");
    });
    btnRetour.addEventListener("click", function () {
        vueAjout.classList.add("cache");
        vueGalerie.classList.remove("cache");
    });
}

// Mettre en vert le bouton cliqué
function activerBouton(boutonClique) {
    const tousLesBoutons = document.querySelectorAll(".filters button");

    for (const bouton of tousLesBoutons) {
        bouton.classList.remove("active");
    }

    boutonClique.classList.add("active");
}

// Afficher les boutons de filtres
function displayFilters(listeCategories, travauxAFiltrer) {
    const filtersContainer = document.querySelector(".filters");
    filtersContainer.innerHTML = "";

    const buttonTous = document.createElement("button");
    buttonTous.textContent = "Tous";
    buttonTous.classList.add("active");
    filtersContainer.appendChild(buttonTous);

    buttonTous.addEventListener("click", function () {
        activerBouton(buttonTous);
        displayWorks(travauxAFiltrer);
    });


    for (const categorie of listeCategories) {

        const button = document.createElement("button");
        button.textContent = categorie.name;
        filtersContainer.appendChild(button);

        button.addEventListener("click", function () {
            activerBouton(button);
            const travauxFiltres = travauxAFiltrer.filter(function (travail) {
                return travail.categoryId === categorie.id;
            });
            displayWorks(travauxFiltres);
        });

    }
}

// Point de départ : récupérer, puis afficher
async function init() {
    const listeTravaux = await getWorks();
    displayWorks(listeTravaux);

    const categoriesRecues = await getCategories();
    displayFilters(categoriesRecues, listeTravaux);

    const token = localStorage.getItem("token");

    if (token) {
        document.body.classList.add("mode-edition");
        displayModaleWorks(listeTravaux);
        displayCategoriesModale(categoriesRecues);
        gererModale();
        gererPreview();
        gererFormulaireAjout(listeTravaux);
        const lienLogin = document.querySelector("#lien-login");
        lienLogin.textContent = "logout";
        lienLogin.addEventListener("click", function (event) {
            event.preventDefault();
            localStorage.removeItem("token");
            window.location.href = "index.html";
        });
    }
}

init(); 
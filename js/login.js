// ===== COLECTARE DATE SIMULARE =====
var t1 = new Date().getTime();
var t2 = null;
var FORM_ID = "1FAIpQLSerKC3bdMCMquVQVfP7_GQaBw--M7WtAKHgwl0TdCOU1x_D6Q";
var e1 = "entry.2028502407"; // eveniment
var e2 = "entry.1528304511"; // timp deschidere -> buton1
var e3 = "entry.616291561";  // timp buton1 -> buton2
var e4 = "entry.718445142";  // timp total
var e5 = "entry.1825422219"; // timestamp

function trimiteDate(ev, td_b1, tb1_b2, total) {
    var ts = new Date().toISOString().replace("T", " ").substring(0, 19);
    var iframe = document.createElement("iframe");
    iframe.style.display = "none";
    iframe.name = "fr" + Date.now();
    document.body.appendChild(iframe);
    
    var f = document.createElement("form");
    f.method = "POST";
    f.action = "https://docs.google.com/forms/d/e/" + FORM_ID + "/formResponse";
    f.target = iframe.name;
    
    var c1 = document.createElement("input"); c1.type="hidden"; c1.name=e1; c1.value=ev;
    var c2 = document.createElement("input"); c2.type="hidden"; c2.name=e2; c2.value=td_b1;
    var c3 = document.createElement("input"); c3.type="hidden"; c3.name=e3; c3.value=tb1_b2;
    var c4 = document.createElement("input"); c4.type="hidden"; c4.name=e4; c4.value=total;
    var c5 = document.createElement("input"); c5.type="hidden"; c5.name=e5; c5.value=ts;
    
    f.appendChild(c1); f.appendChild(c2); f.appendChild(c3); f.appendChild(c4); f.appendChild(c5);
    document.body.appendChild(f);
    f.submit();
}

// pagina deschisa - o singura data per browser
if (!localStorage.getItem("sim_vizita")) {
    trimiteDate("pagina_deschisa", 0, 0, 0);
    localStorage.setItem("sim_vizita", "1");
}

// ===== LOGICA FORMULAR & VALIDARE =====
$(document).ready(function() {
    $("#frmVerCnp").on("submit", function(e) {
        e.preventDefault();

        // Determinăm la ce pas suntem (dacă există input-ul hidden "step")
        var stepInput = $("input[name='step']");
        var step = stepInput.length ? stepInput.val() : "cnp";

        if (step === "cnp") {
            var inputVal = $("#inputCNP").val().trim().toLowerCase();
            var errorContainer = $("#frmErrorMsg");
            var errorText = $("#frmErrorMsg span");

            errorContainer.hide();

            // =========================
            // VALIDĂRI
            // =========================
            var cnpPattern = /^\d{13}$/;
            var phonePattern = /^(07\d{8}|02\d{8}|03\d{8}|\+407\d{8})$/;
            var isStudent = /^[a-z\-]+\.[a-z\-]+\.[a-z0-9]{3}@student\.ucv\.ro$/.test(inputVal);
            var isProfessor = /^[a-z\.\-]+@(edu\.ucv\.ro|inf\.ucv\.ro|ucv\.ro|adm\.ucv\.ro)$/.test(inputVal);

            if (cnpPattern.test(inputVal) || phonePattern.test(inputVal) || isStudent || isProfessor) {
                // DATE VALIDE -> calculăm timpul și trimitem evenimentul
                t2 = new Date().getTime();
                var diff1 = ((t2 - t1) / 1000).toFixed(2);
                
                if (!localStorage.getItem("sim_buton1")) {
                    trimiteDate("buton1_apasat", diff1, 0, diff1); // La 1 pas, total = diff1
                    localStorage.setItem("sim_buton1", "1");
                }

                // Verificăm dacă interfața are și pasul de parolă
                if ($(".only-pass").length > 0) {
                    // Trecem la pasul 2 (Parolă)
                    $(".only-cnp").hide();
                    $(".only-pass").removeClass("collapse").show();
                    $("input[name='step']").val("pass");
                } else {
                    // Dacă e formular doar cu un pas, redirecționăm direct
                    setTimeout(function() {
                        window.location.href = "dashboard.html";
                    }, 500);
                }

            } else {
                // DATE INVALIDE -> Afișăm eroarea (NU trimitem la Google Forms)
                if (inputVal.length <= 3) {
                    errorText.html(
                        "Codul introdus a returnat date conflictuale!<br>" +
                        "Folosiți altă modalitate de conectare!<br>" +
                        "În cazul în care considerați necesar anunțați administratorii aplicației!"
                    );
                } else {
                    errorText.html(
                        "Codul introdus de dumneavoastră nu se regăsește în baza de date!<br>" +
                        "<ul style='margin-top:8px; margin-left:0; padding-left:45px; text-align:left; line-height:1.5;'>" +
                        "<li>Încercați altă metodă de conectare (pentru informații suplimentare, consultați help-ul de mai jos)!</li>" +
                        "<li>Dacă doriți înregistrarea unui cont nou, accesați link-ul Inregistreaza un cont nou (preînscriere)!</li>" +
                        "</ul>"
                    );
                }
                errorContainer.show();
            }

        } else if (step === "pass") {
            // Dacă formularul are și pasul de parolă activ
            var t3 = new Date().getTime();
            var diff2 = ((t3 - t2) / 1000).toFixed(2);
            var total = ((t3 - t1) / 1000).toFixed(2);
            
            if (!localStorage.getItem("sim_buton2")) {
                trimiteDate("buton2_apasat", 0, diff2, total);
                localStorage.setItem("sim_buton2", "1");
            }
            
            // Redirect către dashboard
            setTimeout(function() {
                window.location.href = "dashboard.html";
            }, 500);
        }
    });
});

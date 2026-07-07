document.getElementById("studentForm").addEventListener("submit", function(e){

    let percentage = document.getElementById("percentage").value;

    if (percentage > 100 || percentage < 0) {
        e.preventDefault();
        alert("Percentage must be between 0 and 100");
        return;
    }

    alert("Form Submitted Successfully!");
});
document.addEventListener("DOMContentLoaded", () => {

    const deleteForms = document.querySelectorAll(".delete-form");

    deleteForms.forEach((form) => {

        form.addEventListener("submit", function (e) {

            e.preventDefault();

            const item = form.dataset.item || "item";

            Swal.fire({
                title: `Delete ${item}?`,
                text: `This ${item.toLowerCase()} will be permanently deleted.`,
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#fe424d",
                cancelButtonColor: "#6c757d",
                confirmButtonText: "Yes, Delete",
                cancelButtonText: "Cancel",
                reverseButtons: true
            }).then((result) => {

                if (result.isConfirmed) {
                    form.submit();
                }

            });

        });

    });

});
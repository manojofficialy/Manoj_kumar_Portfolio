// Companies functionality
document.getElementById('addCompanyBtn').addEventListener('click', showAddCompanyModal);
document.getElementById('companyForm').addEventListener('submit', handleCompanySubmit);

let companies = [];
let editingCompanyId = null;

// Load companies
async function loadCompanies() {
    try {
        const response = await fetch(`${API_BASE}/companies`);
        companies = await response.json();
        populateCompaniesTable();
    } catch (error) {
        console.error('Error loading companies:', error);
        showAlert('Error loading companies', 'danger');
    }
}

// Populate companies table
function populateCompaniesTable() {
    const tbody = document.querySelector('#companiesTable tbody');
    tbody.innerHTML = '';
    
    if (companies.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No companies found</td></tr>';
        return;
    }
    
    companies.forEach(company => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${company._id || company.id}</td>
            <td>${company.name}</td>
            <td>${company.description.substring(0, 50)}...</td>
            <td>${company.address.substring(0, 30)}...</td>
            <td>${company.website ? `<a href="${company.website}" target="_blank">Visit</a>` : 'N/A'}</td>
            <td>
                <button class="btn btn-primary" onclick="viewCompany('${company._id || company.id}')">View</button>
                <button class="btn btn-secondary" onclick="editCompany('${company._id || company.id}')">Edit</button>
                <button class="btn btn-danger" onclick="deleteCompany('${company._id || company.id}')">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Show add company modal
function showAddCompanyModal() {
    editingCompanyId = null;
    document.getElementById('companyModalTitle').textContent = 'Add Company';
    document.getElementById('companyForm').reset();
    document.getElementById('companyId').value = '';
    document.getElementById('companyModal').style.display = 'flex';
}

// View company details
function viewCompany(companyId) {
    const company = companies.find(c => (c._id || c.id) === companyId);
    if (company) {
        alert(`Company Details:\n\nName: ${company.name}\nDescription: ${company.description}\nAddress: ${company.address}\nWebsite: ${company.website || 'N/A'}`);
    }
}

// Edit company
function editCompany(companyId) {
    const company = companies.find(c => (c._id || c.id) === companyId);
    if (company) {
        editingCompanyId = companyId;
        document.getElementById('companyModalTitle').textContent = 'Edit Company';
        document.getElementById('companyId').value = companyId;
        document.getElementById('companyName').value = company.name;
        document.getElementById('companyDescription').value = company.description;
        document.getElementById('companyAddress').value = company.address;
        document.getElementById('companyWebsite').value = company.website || '';
        document.getElementById('companyModal').style.display = 'flex';
    }
}

// Handle company form submission
async function handleCompanySubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const companyData = {
        name: formData.get('companyName'),
        description: formData.get('companyDescription'),
        address: formData.get('companyAddress'),
        website: formData.get('companyWebsite')
    };
    
    try {
        let response;
        if (editingCompanyId) {
            // Update existing company
            response = await fetch(`${API_BASE}/companies/${editingCompanyId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(companyData)
            });
        } else {
            // Create new company
            response = await fetch(`${API_BASE}/companies`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(companyData)
            });
        }
        
        if (response.ok) {
            document.getElementById('companyModal').style.display = 'none';
            showAlert(`Company ${editingCompanyId ? 'updated' : 'added'} successfully!`, 'success');
            loadCompanies();
        } else {
            const error = await response.json();
            showAlert(error.message || `Error ${editingCompanyId ? 'updating' : 'adding'} company`, 'danger');
        }
    } catch (error) {
        console.error('Error saving company:', error);
        showAlert(`Error ${editingCompanyId ? 'updating' : 'adding'} company`, 'danger');
    }
}

// Delete company
async function deleteCompany(companyId) {
    if (confirm('Are you sure you want to delete this company?')) {
        try {
            const response = await fetch(`${API_BASE}/companies/${companyId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            
            if (response.ok) {
                showAlert('Company deleted successfully!', 'success');
                loadCompanies();
            } else {
                const error = await response.json();
                showAlert(error.message || 'Error deleting company', 'danger');
            }
        } catch (error) {
            console.error('Error deleting company:', error);
            showAlert('Error deleting company', 'danger');
        }
    }
}
// Jobs functionality
document.getElementById('addJobBtn').addEventListener('click', showAddJobModal);
document.getElementById('jobForm').addEventListener('submit', handleJobSubmit);

let jobs = [];
let editingJobId = null;

// Load jobs
async function loadJobs() {
    try {
        const response = await fetch(`${API_BASE}/jobs`);
        jobs = await response.json();
        populateJobsList();
    } catch (error) {
        console.error('Error loading jobs:', error);
        showAlert('Error loading jobs', 'danger');
    }
}

// Populate jobs list
function populateJobsList() {
    const jobsList = document.getElementById('jobsList');
    jobsList.innerHTML = '';
    
    if (jobs.length === 0) {
        jobsList.innerHTML = '<div class="card"><p>No jobs found</p></div>';
        return;
    }
    
    jobs.forEach(job => {
        const jobCard = document.createElement('div');
        jobCard.className = 'card job-card';
        jobCard.innerHTML = `
            <h3>${job.position}</h3>
            <p class="company">${job.company.name}</p>
            <p>${job.description}</p>
            <p><strong>Requirements:</strong> ${job.requirements}</p>
            <div class="details">
                <div>
                    <p><strong>Pay Rate:</strong> ${job.payRate}</p>
                    <p><strong>Last Date:</strong> ${new Date(job.lastDate).toLocaleDateString()}</p>
                </div>
                <div>
                    <p><strong>Applicants:</strong> ${job.currentApplicants}/${job.maxApplicants}</p>
                    <div>
                        <button class="btn btn-primary" onclick="viewJobDetails('${job._id || job.id}')">View Details</button>
                        <button class="btn btn-secondary" onclick="editJob('${job._id || job.id}')">Edit</button>
                        <button class="btn btn-danger" onclick="deleteJob('${job._id || job.id}')">Delete</button>
                    </div>
                </div>
            </div>
        `;
        jobsList.appendChild(jobCard);
    });
}

// Show add job modal
async function showAddJobModal() {
    editingJobId = null;
    document.getElementById('jobModalTitle').textContent = 'Add Job';
    document.getElementById('jobForm').reset();
    document.getElementById('jobId').value = '';
    
    // Load companies for dropdown
    try {
        const response = await fetch(`${API_BASE}/companies`);
        const companies = await response.json();
        
        const companySelect = document.getElementById('jobCompany');
        companySelect.innerHTML = '<option value="">Select Company</option>';
        companies.forEach(company => {
            const option = document.createElement('option');
            option.value = company._id || company.id;
            option.textContent = company.name;
            companySelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading companies:', error);
        showAlert('Error loading companies', 'danger');
    }
    
    document.getElementById('jobModal').style.display = 'flex';
}

// View job details
function viewJobDetails(jobId) {
    const job = jobs.find(j => (j._id || j.id) === jobId);
    if (job) {
        alert(`Job Details:\n\nPosition: ${job.position}\nCompany: ${job.company.name}\nDescription: ${job.description}\nRequirements: ${job.requirements}\nPay Rate: ${job.payRate}\nLast Date: ${new Date(job.lastDate).toLocaleDateString()}\nMax Applicants: ${job.maxApplicants}\nCurrent Applicants: ${job.currentApplicants}`);
    }
}

// Edit job
async function editJob(jobId) {
    const job = jobs.find(j => (j._id || j.id) === jobId);
    if (job) {
        editingJobId = jobId;
        document.getElementById('jobModalTitle').textContent = 'Edit Job';
        document.getElementById('jobId').value = jobId;
        document.getElementById('jobPosition').value = job.position;
        document.getElementById('jobDescription').value = job.description;
        document.getElementById('jobRequirements').value = job.requirements;
        document.getElementById('jobPayRate').value = job.payRate;
        document.getElementById('jobLastDate').value = new Date(job.lastDate).toISOString().split('T')[0];
        document.getElementById('jobMaxApplicants').value = job.maxApplicants;
        
        // Load companies for dropdown and set current company
        try {
            const response = await fetch(`${API_BASE}/companies`);
            const companies = await response.json();
            
            const companySelect = document.getElementById('jobCompany');
            companySelect.innerHTML = '<option value="">Select Company</option>';
            companies.forEach(company => {
                const option = document.createElement('option');
                option.value = company._id || company.id;
                option.textContent = company.name;
                option.selected = (company._id || company.id) === (job.company._id || job.company.id);
                companySelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading companies:', error);
            showAlert('Error loading companies', 'danger');
        }
        
        document.getElementById('jobModal').style.display = 'flex';
    }
}

// Handle job form submission
async function handleJobSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const jobData = {
        position: formData.get('jobPosition'),
        company: formData.get('jobCompany'),
        description: formData.get('jobDescription'),
        requirements: formData.get('jobRequirements'),
        payRate: formData.get('jobPayRate'),
        lastDate: formData.get('jobLastDate'),
        maxApplicants: parseInt(formData.get('jobMaxApplicants'))
    };
    
    try {
        let response;
        if (editingJobId) {
            // Update existing job
            response = await fetch(`${API_BASE}/jobs/${editingJobId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(jobData)
            });
        } else {
            // Create new job
            response = await fetch(`${API_BASE}/jobs`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify(jobData)
            });
        }
        
        if (response.ok) {
            document.getElementById('jobModal').style.display = 'none';
            showAlert(`Job ${editingJobId ? 'updated' : 'added'} successfully!`, 'success');
            loadJobs();
        } else {
            const error = await response.json();
            showAlert(error.message || `Error ${editingJobId ? 'updating' : 'adding'} job`, 'danger');
        }
    } catch (error) {
        console.error('Error saving job:', error);
        showAlert(`Error ${editingJobId ? 'updating' : 'adding'} job`, 'danger');
    }
}

// Delete job
async function deleteJob(jobId) {
    if (confirm('Are you sure you want to delete this job?')) {
        try {
            const response = await fetch(`${API_BASE}/jobs/${jobId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            
            if (response.ok) {
                showAlert('Job deleted successfully!', 'success');
                loadJobs();
            } else {
                const error = await response.json();
                showAlert(error.message || 'Error deleting job', 'danger');
            }
        } catch (error) {
            console.error('Error deleting job:', error);
            showAlert('Error deleting job', 'danger');
        }
    }
}
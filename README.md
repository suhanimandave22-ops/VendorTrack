# VendorTrack – Vendor Management System

## Project Description

VendorTrack is a web-based Vendor Management System developed to manage supplier information and vendor-related documents efficiently.

The main purpose of this project is to provide a centralized platform where users can manage supplier records and organize vendor-related documents.

## Technologies Used

- **Frontend:** React.js, JavaScript, HTML5, CSS3
- **Backend:** Python, Django
- **API:** Django REST Framework
- **Database:** MySQL
- **Tools:** VS Code, Git, GitHub

## Features

1. User Login and Token-Based Authentication
2. Admin Dashboard
3. Supplier Management
4. Vendor Document Management
5. REST API Integration
6. MySQL Database Integration

## Project Modules

### 1. Login Module
Provides login functionality with token-based authentication.

### 2. Dashboard Module
Displays the main dashboard with important project information.

### 3. Supplier Module
Allows users to manage supplier information and records.

### 4. Document Module
Provides backend functionality for managing supplier-related documents.

## Project Structure

```text
VendorTrack/
│
├── backend/
│   ├── config/
│   ├── suppliers/
│   ├── documents/
│   └── manage.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
└── .gitignore
```

## Installation and Setup

### Backend Setup

1. Clone the repository:

```bash
git clone https://github.com/suhanimandave22-ops/VendorTrack.git
cd VendorTrack
```

2. Navigate to the backend folder:

```bash
cd backend
```

3. Create and activate a virtual environment:

```bash
python -m venv myenv
myenv\Scripts\activate
```

4. Install the required dependencies. Make sure the project dependencies, including Django, Django REST Framework, MySQL driver, django-cors-headers, drf-spectacular and python-dotenv, are installed.

5. Create a `.env` file inside the backend folder and configure the following variables:

```env
SECRET_KEY=your_secret_key
DB_NAME=vendortrack_db
DB_USER=root
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=3306
```

6. Run database migrations:

```bash
python manage.py migrate
```

7. Start the Django development server:

```bash
python manage.py runserver
```

Backend URL: `http://127.0.0.1:8000/`

### Frontend Setup

Open another terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Frontend URL: `http://localhost:5173/`

## API Endpoints

- `/api/suppliers/`
- `/api/documents/`

## Project Objective

The objective of VendorTrack is to simplify vendor management, maintain supplier records, and organize important documents in one centralized system.

## Future Scope

- Advanced supplier search and filtering
- Document expiry notifications
- Vendor performance tracking
- Improved dashboard analytics
- Enhanced document management

## Project Status

The project is currently under development and has been uploaded to GitHub. Live deployment is planned.

## Developed By

**Suhani Mandave**

GitHub: [suhanimandave22-ops](https://github.com/suhanimandave22-ops)

## Conclusion

VendorTrack aims to make vendor information and document management more organized and efficient through a centralized web-based application.

---

**VendorTrack – Simplifying Vendor Management.**

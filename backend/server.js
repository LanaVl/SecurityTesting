const express = require('express')
const bodyParser = require("body-parser");
const app = express();

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(function(req, res, next) {
    res.header("Access-Control-Allow-Origin", "*"); 
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, X-API-Key, X-User-ID, X-Request-ID, Authorization");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    next();
});


const database = {
    customers: [
        { id: 1, name: "Americas Inc.", employees: 100, size: "Small", contactInfo: { name: "John Smith", email: "jsmith@americasinc.com"} },
        { id: 2, name: "Caribian Airlnis", employees: 1000, size: "Medium", contactInfo: { name: "Jose Martinez", email: "martines@cair.com"} },
        { id: 3, name: "MacroSoft", employees: 540, size: "Medium", contactInfo: { name: "Bill Paxton", email: "bp@ms.com"} },
        { id: 4, name: "United Brands", employees: 20, size: "Small" },
        { id: 5, name: "Bananas Corp", employees: 1001, size: "Big", contactInfo: { name: "Xavier Hernandez", email: "xavier@bananas.com"} },
        { id: 6, name: "XPTO.com", employees: 101, size: "Medium", contactInfo: { name: "Daniel Zuck", email: "zuckh@xpto.com"} }
    ],
    nextId: 7
};

const getSize = (customer) => {
    return customer.employees <= 100 ? "Small" : customer.employees <= 1000 ? "Medium" : "Big";
}

// Middleware to validate custom headers
const validateHeaders = (req, res, next) => {
    const apiKey = req.headers['x-api-key'];
    const userId = req.headers['x-user-id'];
    
    // For demo purposes, we're being lenient. In production, validate these properly.
    if (req.method !== 'GET' && !apiKey) {
        return res.status(401).json({ error: 'Unauthorized', message: 'X-API-Key header is required for this operation' });
    }
    
    req.customHeaders = {
        apiKey: apiKey || 'anonymous',
        userId: userId || 'anonymous',
        requestId: req.headers['x-request-id'] || `req-${Date.now()}`
    };
    
    next();
};

// GET /customers - List all customers with optional filtering
app.get('/customers', validateHeaders, (req, res) => {
    const { size, minEmployees, maxEmployees } = req.query;
    let customers = [...database.customers];
    
    // Apply filters if provided
    if (size) {
        customers = customers.filter(c => c.size.toLowerCase() === size.toLowerCase());
    }
    if (minEmployees) {
        customers = customers.filter(c => c.employees >= parseInt(minEmployees));
    }
    if (maxEmployees) {
        customers = customers.filter(c => c.employees <= parseInt(maxEmployees));
    }
    
    res.json({
        requestId: req.customHeaders.requestId,
        count: customers.length,
        customers: customers
    });
});

// GET /customers/:id - Get a specific customer
app.get('/customers/:id', validateHeaders, (req, res) => {
    const id = parseInt(req.params.id);
    const customer = database.customers.find(c => c.id === id);
    
    if (!customer) {
        return res.status(404).json({ 
            error: 'Not Found', 
            message: `Customer with id ${id} not found`,
            requestId: req.customHeaders.requestId
        });
    }
    
    res.json({
        requestId: req.customHeaders.requestId,
        customer: customer
    });
});

// POST /customers - Create a new customer
app.post('/customers', validateHeaders, (req, res) => {
    const { name, employees, contactInfo } = req.body;
    
    if (!name || !employees) {
        return res.status(400).json({ 
            error: 'Bad Request', 
            message: 'Name and employees are required fields',
            requestId: req.customHeaders.requestId
        });
    }
    
    const newCustomer = {
        id: database.nextId++,
        name,
        employees: parseInt(employees),
        size: getSize({ employees: parseInt(employees) }),
        contactInfo: contactInfo || undefined
    };
    
    database.customers.push(newCustomer);
    
    res.status(201).json({
        requestId: req.customHeaders.requestId,
        message: 'Customer created successfully',
        customer: newCustomer
    });
});

// PUT /customers/:id - Update a customer
app.put('/customers/:id', validateHeaders, (req, res) => {
    const id = parseInt(req.params.id);
    const customerIndex = database.customers.findIndex(c => c.id === id);
    
    if (customerIndex === -1) {
        return res.status(404).json({ 
            error: 'Not Found', 
            message: `Customer with id ${id} not found`,
            requestId: req.customHeaders.requestId
        });
    }
    
    const { name, employees, contactInfo } = req.body;
    const currentCustomer = database.customers[customerIndex];
    
    // Update only provided fields
    if (name) currentCustomer.name = name;
    if (employees) {
        currentCustomer.employees = parseInt(employees);
        currentCustomer.size = getSize(currentCustomer);
    }
    if (contactInfo) currentCustomer.contactInfo = contactInfo;
    
    database.customers[customerIndex] = currentCustomer;
    
    res.json({
        requestId: req.customHeaders.requestId,
        message: 'Customer updated successfully',
        customer: currentCustomer
    });
});

// DELETE /customers/:id - Delete a customer
app.delete('/customers/:id', validateHeaders, (req, res) => {
    const id = parseInt(req.params.id);
    const customerIndex = database.customers.findIndex(c => c.id === id);
    
    if (customerIndex === -1) {
        return res.status(404).json({ 
            error: 'Not Found', 
            message: `Customer with id ${id} not found`,
            requestId: req.customHeaders.requestId
        });
    }
    
    const deletedCustomer = database.customers.splice(customerIndex, 1)[0];
    
    res.json({
        requestId: req.customHeaders.requestId,
        message: 'Customer deleted successfully',
        customer: deletedCustomer
    });
});

// Original endpoint - kept for backward compatibility
app.post('/', (req, res) => {
    const { name } = req.body;
    const response = {
        name,
    // const { name } = req.body;
    // const unsafeData = eval(name);
    // const response = {
    //     name: unsafeData,
        timestamp: (new Date()).toDateString(),
        customers: database.customers.map(customer => {
            customer.size = getSize(customer);
            return customer;
        })
    };
    return res.json(response);
});

const port = process.env.PORT || 3001;
app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
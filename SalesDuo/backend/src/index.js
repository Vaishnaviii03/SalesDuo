const express = require('express');
const bodyParser = require('body-parser');
const apiRouterFunction = require('./routes/api'); 
const dbFactory = require('./services/db'); 

const app = express();
app.use(bodyParser.json());


const { 
    connectDB, 
    syncDB, 
    OptimizationModel,
    AsinModel          
} = dbFactory();

const initializedApiRouter = apiRouterFunction({ OptimizationModel, AsinModel });


app.use('/api', initializedApiRouter); 

const PORT = process.env.PORT || 4000;

connectDB().then(() => {
    
    app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
}).catch(error => {
    console.error("Failed to start server due to database error:", error.message);
    process.exit(1);
});

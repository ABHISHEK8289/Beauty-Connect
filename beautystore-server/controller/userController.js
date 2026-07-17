const users = require('../model/userModel')
const jsw = require('jsonwebtoken')




// register
exports.registerController = async (req,res)=>{
    console.log("Inside registerController");
    const {username,password,email} = req.body
    console.log(username,password,email);

    try{
        // check mail in model
        const existingUser = await users.findOne({email})
        if(existingUser){
            res.status(409).json("user Already exist..please login")
        }else{
            const newUser = new users({
                username,email,password
            })
            await newUser.save()
            res.status(200).json(newUser)
        }
    }catch(error){
        console.log(error);
        res.status(500).json(error)
    }


}

// login controller
exports.loginController = async (req,res)=>{
    console.log("inside loginController");
    const {email,password} = req.body
    console.log(email,password);
    try{
        // check mail in model
        const existingUser = await users.findOne({email})
        if(existingUser){
            if(password == existingUser.password){
                // generate token
                const token = jsw.sign({userMail:existingUser.email,role:existingUser.role},process.env.JWTSECRET)
                res.status(200).json({user:existingUser,token})
            }else{
                res.status(401).json("incorrect email/password")
            }
        }else{
            res.status(404).json("Account doesnot Exist!!!")
        }
    }catch(error){
        console.log(error);
        res.status(500).json(error)
    }
}
//google login

exports.googleLoginController = async (req,res)=>{
    console.log("inside googleLoginController");
    const {email,password,username,picture} = req.body
    console.log(email,password,username,picture);
    try{
        // check mail in model
        const existingUser = await users.findOne({email})
        if(existingUser){
        //    login
        const token = jsw.sign({userMail:existingUser.email,role:existingUser.role},process.env.JWTSECRET)
                res.status(200).json({user:existingUser,token})
        }else{
            // register
            const newUser =  await users.create({
                username,email,password,picture

            })
            const token = jsw.sign({userMail:newUser.email,role:newUser.role},process.env.JWTSECRET)
                res.status(200).json({user:existingUser,token})
            res.status(200).json({user:newUser,token})
            
        }
    }catch(error){
        console.log(error);
        res.status(500).json(error)
    }
}



package com.papoel.nyx.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    @GetMapping("/")
    public String home() {
        return "🚀 Application Nyx est en ligne sur le port 8000 !";
    }

    @GetMapping("/hello")
    public String hello() {
        return "<h1 style='font-family:sans-serif; color:#007bff;'>Hello World depuis Nyx 👋</h1>";
    }
}


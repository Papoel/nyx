# 🌓 Nyx

<p align="center">
  <img src="https://wakatime.com/badge/user/b00c68bd-cbed-409e-a2c0-719a6f4ea11a/project/afbf0b1b-9bd9-4b05-ab0a-e9c2b5018f74.svg" alt="Wakatime Project">    
  <img src="https://img.shields.io/badge/Java-25-orange?logo=openjdk&logoColor=white" alt="Java 25">
  <img src="https://img.shields.io/badge/Spring%20Boot-3.5.6-brightgreen?logo=springboot&logoColor=white" alt="Spring Boot">
  <img src="https://img.shields.io/badge/Angular-20.3.6-red?logo=angular&logoColor=white" alt="Angular 20.3.6">
  <img src="https://img.shields.io/badge/Docker-Ready-blue?logo=docker&logoColor=white" alt="Docker Ready">

</p>

> **Nyx** est un projet d’apprentissage visant à explorer l’écosystème **Java**, **Spring Boot** et **Angular** à travers une application complète, du backend au frontend.

---

## 🚀 Objectif du projet

Ce projet a pour but de :
- Découvrir et maîtriser les bases de **Spring Boot** (architecture REST, entités, services, repositories, etc.)
- Comprendre l’intégration d’un **frontend Angular** avec un backend Java
- Manipuler **Docker** pour orchestrer les environnements de développement
- Expérimenter les bonnes pratiques de structuration d’un projet fullstack moderne

---

## 🧰 Prérequis

Avant de démarrer, assure-toi d’avoir installé :

- **Java 25**
- **Docker & Docker Compose**
- **Make**
- (Optionnel) **VSCode**, **IntelliJ IDEA** ou **Eclipse**

---

## ⚙️ Installation & Démarrage

### 1️⃣ Lancer les services Docker

```bash
make start
```

Cette commande démarre les conteneurs nécessaires, dont la base de données.  
Une interface d’administration est accessible via **phpMyAdmin** à l’adresse :

👉 [http://localhost:8085](http://localhost:8085)

---

### 2️⃣ Lancer l’application Java

Deux options s’offrent à toi :

#### 💻 Via VSCode
```bash
make start && make java
```

#### 🧠 Via ton IDE (IntelliJ / Eclipse)
```bash
make start
```
Puis exécute l’application directement depuis ton environnement de développement.

---

## 🏗️ Stack technique

| Côté | Technologie | Description |
|------|--------------|--------------|
| Backend | **Spring Boot** | API REST, gestion des entités et services |
| Frontend | **Angular** | Interface web moderne et réactive |
| Base de données | **MySQL** | Stockage relationnel des données |
| Environnement | **Docker** | Conteneurisation des services |
| Interface SQL | **phpMyAdmin** | Administration de la base MySQL |

---

## 🧪 Exemple de frameworks / librairies

- [Spring Boot](https://spring.io/projects/spring-boot) – Backend Java rapide à mettre en œuvre
- [Angular](https://angular.io/) – Framework frontend TypeScript moderne
- [Materialize.css](http://materializecss.com) – Framework CSS pour le design du front
- [Lombok](https://projectlombok.org/) – Réduction du boilerplate côté Java

---

## 🧩 Contribution

Les contributions sont les bienvenues !  
Merci de consulter le fichier [CONTRIBUTING.md](https://example.org) (à venir) pour plus de détails.

---

## 🏷️ Versions

- **Dernière version stable :** `0.0.1`
- **En développement :** `main`
- **Historique complet :** [Versions du projet](https://github.com/Papoel/nyx/releases)

---

## 👤 Auteur

**Pascal BRIFFARD** — _alias_ [@Papoel](https://github.com/Papoel)
> Développeur backend passionné, explorant l’écosystème Java / Spring Boot avec curiosité et rigueur.

---

## ⚖️ Licence

Ce projet est actuellement **non licencié**.  
Il est publié dans un but **d’apprentissage et d’expérimentation**.


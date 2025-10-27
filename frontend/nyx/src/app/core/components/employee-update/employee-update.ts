// ============================================================================
// IMPORTS - Tous les modules et services nécessaires pour ce composant
// ============================================================================
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';      // Pour les directives *ngIf, *ngFor
import { FormsModule } from '@angular/forms';        // Pour utiliser [(ngModel)] sur les inputs
import { HttpClientModule } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';  // Pour navigation et récupération des paramètres d'URL
import { EmployeeService } from '../../services/employee.service';  // Service pour communiquer avec l'API
import { Employee } from '../../models/employee.model';  // Interface définissant la structure d'un employé
import { ToastService, Toast } from '../../services/toast.service';  // Service pour afficher des notifications
import { Observable } from 'rxjs';  // Pour gérer les flux de données asynchrones

// ============================================================================
// DÉCORATEUR @Component - Configure ce composant Angular
// ============================================================================
@Component({
  selector: 'app-employee-update',  // Nom utilisé dans le HTML : <app-employee-update>
  imports: [
    CommonModule,      // Nécessaire pour *ngIf, *ngFor, pipes, etc.
    FormsModule,       // Nécessaire pour [(ngModel)] - liaison bidirectionnelle
    HttpClientModule   // Nécessaire pour les appels HTTP
  ],
  providers: [EmployeeService],  // Service injecté localement dans ce composant
  templateUrl: './employee-update.html',  // Fichier HTML du template
  styleUrl: './employee-update.css'       // Fichier CSS des styles
})

// ============================================================================
// CLASSE DU COMPOSANT - Logique métier de la page de mise à jour d'employé
// ============================================================================
// OnInit est une interface qui nous oblige à implémenter la méthode ngOnInit()
// Cette méthode est appelée automatiquement quand le composant est initialisé
export class EmployeeUpdate implements OnInit {

  // ==========================================================================
  // PROPRIÉTÉS - Variables d'état du composant
  // ==========================================================================
  
  // ID de l'employé à modifier (récupéré depuis l'URL)
  // Le "!" signifie "cette propriété sera initialisée dans ngOnInit"
  employeeId!: number;
  
  // CHAMPS DU FORMULAIRE
  // Ces propriétés sont liées aux inputs HTML via [(ngModel)]
  // Exemple : <input [(ngModel)]="email"> lie l'input à cette propriété
  // Quand l'utilisateur tape, la propriété est mise à jour automatiquement
  email: string = '';           // Adresse email de l'employé
  password: string = '';        // Nouveau mot de passe (optionnel)
  confirmPassword: string = ''; // Confirmation du nouveau mot de passe
  firstname: string = '';       // Prénom de l'employé
  lastname: string = '';        // Nom de famille de l'employé
  
  // VARIABLES DE VALIDATION
  // Ces booléens sont utilisés pour afficher/masquer les messages d'erreur
  // et pour activer/désactiver le bouton de soumission
  passwordsMatch: boolean = false;  // true si password === confirmPassword
  
  // FLUX DE NOTIFICATIONS (Observable)
  // Un Observable est un flux de données qui peut émettre plusieurs valeurs au fil du temps
  // Ici, toasts$ contient la liste des notifications à afficher
  // Le "$" à la fin est une convention pour indiquer qu'il s'agit d'un Observable
  toasts$: Observable<Toast[]>;

  // ==========================================================================
  // CONSTRUCTEUR - Injection de dépendances
  // ==========================================================================
  // Le constructeur est appelé en premier quand Angular crée le composant
  // Les services déclarés ici sont automatiquement créés/injectés par Angular
  // Le mot-clé "private" les rend accessibles dans toute la classe via "this."
  constructor(
    private employeeService: EmployeeService,  // Service pour les opérations CRUD sur les employés
    private route: ActivatedRoute,             // Service pour accéder aux paramètres de l'URL
    private router: Router,                    // Service pour naviguer entre les pages
    private toastService: ToastService         // Service pour afficher des notifications toast
  ) {
    // On s'abonne immédiatement au flux de notifications
    // Chaque fois qu'une notification est ajoutée, le template sera mis à jour
    this.toasts$ = this.toastService.getToasts();
  }

  // ==========================================================================
  // MÉTHODE ngOnInit - Hook du cycle de vie Angular
  // ==========================================================================
  // Cette méthode est appelée APRÈS le constructeur, quand le composant est prêt
  // C'est l'endroit idéal pour :
  // 1. Récupérer des données depuis l'URL
  // 2. Charger des données depuis le serveur
  // 3. Initialiser des variables qui dépendent d'autres services
  ngOnInit(): void {
    // ÉTAPE 1 : Récupération de l'ID depuis l'URL
    // Si l'URL est : /employees/edit/5
    // alors this.route.snapshot.paramMap.get('id') retourne "5"
    // snapshot = photo instantanée des paramètres de l'URL au moment du chargement
    const id = this.route.snapshot.paramMap.get('id');
    
    // On convertit la chaîne "5" en nombre 5 avec Number()
    this.employeeId = Number(id);
    
    // ÉTAPE 2 : Chargement des données de l'employé depuis le serveur
    // Cette méthode va remplir les champs du formulaire avec les données existantes
    this.loadEmployeeData();
  }

  // ==========================================================================
  // MÉTHODE loadEmployeeData - Charge les données de l'employé depuis l'API
  // ==========================================================================
  // Cette méthode fait un appel HTTP GET pour récupérer les informations
  // de l'employé et pré-remplir le formulaire
  private loadEmployeeData(): void {
    // On appelle le service qui fait un GET /api/employees/{id}
    // .subscribe() nous permet d'écouter la réponse du serveur
    this.employeeService.getEmployee(this.employeeId).subscribe({
      
      // CALLBACK "next" : Appelé quand on reçoit les données avec succès (HTTP 200)
      next: (employee: Employee) => {
        // On remplit les propriétés du composant avec les données reçues
        // Ces propriétés sont liées aux inputs via [(ngModel)]
        // donc les champs seront automatiquement remplis dans le formulaire
        this.email = employee.email;
        this.firstname = employee.firstname;
        this.lastname = employee.lastname;
        
        // SÉCURITÉ : On ne charge PAS le mot de passe existant
        // 1. Le serveur ne devrait jamais renvoyer le mot de passe (hashé)
        // 2. L'utilisateur doit le ressaisir s'il veut le changer
        // Les champs password restent donc vides
      },
      
      // CALLBACK "error" : Appelé si une erreur survient
      // (serveur injoignable, erreur 404, 500, etc.)
      error: (error: any) => {
        console.error('❌ Erreur lors du chargement des données:', error);
        
        // On extrait le message d'erreur du serveur ou on utilise un message par défaut
        const errorMessage = error.error?.message || 'Impossible de charger les données de l\'employé.';
        
        // On affiche une notification d'erreur rouge à l'utilisateur
        this.toastService.showDanger(errorMessage);
      }
    });
  }

  // ==========================================================================
  // MÉTHODE checkPasswordMatch - Vérifie que les mots de passe correspondent
  // ==========================================================================
  // Cette méthode est appelée à chaque fois que l'utilisateur tape dans
  // les champs password ou confirmPassword (événement (input) dans le HTML)
  checkPasswordMatch(): void {
    // La validation réussit si :
    // 1. Les deux mots de passe sont identiques
    // 2. ET le mot de passe n'est pas vide
    this.passwordsMatch = this.password === this.confirmPassword && this.password.length > 0;
  }

  // ==========================================================================
  // MÉTHODE isEmailValid - Valide le format de l'adresse email
  // ==========================================================================
  // Utilise une expression régulière (regex) pour vérifier que l'email
  // a un format valide : quelquechose@domaine.extension
  isEmailValid(): boolean {
    // EXPLICATION DE LA REGEX :
    // ^        : début de la chaîne
    // [^\s@]+  : au moins 1 caractère qui n'est pas un espace ou @
    // @        : le caractère @
    // [^\s@]+  : au moins 1 caractère qui n'est pas un espace ou @
    // \.       : un point (le \ échappe le caractère spécial)
    // [^\s@]+  : au moins 1 caractère qui n'est pas un espace ou @
    // $        : fin de la chaîne
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    // .test() retourne true si l'email correspond au pattern, false sinon
    return emailRegex.test(this.email);
  }

  // ==========================================================================
  // MÉTHODE isFormValid - Vérifie que tout le formulaire est valide
  // ==========================================================================
  // Cette méthode est utilisée pour activer/désactiver le bouton "Mettre à jour"
  // Le bouton sera grisé et non cliquable si cette méthode retourne false
  isFormValid(): boolean {
    return (
      // L'email doit avoir un format valide
      this.isEmailValid() &&
      
      // Le prénom ne doit pas être vide (trim() enlève les espaces au début/fin)
      this.firstname.trim().length > 0 &&
      
      // Le nom ne doit pas être vide
      this.lastname.trim().length > 0 &&
      
      // LOGIQUE POUR LE MOT DE PASSE :
      // - Si l'utilisateur ne saisit rien : OK (on ne change pas le mot de passe)
      // - Si l'utilisateur commence à saisir : les 2 champs doivent correspondre
      (this.password.length === 0 || this.passwordsMatch)
    );
  }

  // ==========================================================================
  // MÉTHODE getEmailInputClass - Retourne les classes CSS pour le champ email
  // ==========================================================================
  // Cette méthode change dynamiquement l'apparence du champ email selon son état :
  // - Gris : aucune saisie
  // - Vert : email valide
  // - Rouge : email invalide
  getEmailInputClass(): string {
    // État 1 : Champ vide - Apparence neutre (bordure grise)
    if (this.email.length === 0) {
      return 'w-full px-4 py-3 text-gray-600 placeholder:text-gray-400 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors outline-none';
    }
    
    // État 2 : Email valide - Apparence positive (bordure verte)
    if (this.isEmailValid()) {
      return 'w-full px-4 py-3 text-gray-600 placeholder:text-gray-400 border-2 border-green-500 rounded-lg focus:ring-2 focus:ring-green-500 transition-colors outline-none';
    }
    
    // État 3 : Email invalide - Apparence négative (bordure rouge)
    return 'w-full px-4 py-3 text-gray-600 placeholder:text-gray-400 border-2 border-red-500 rounded-lg focus:ring-2 focus:ring-red-500 transition-colors outline-none';
  }

  // ==========================================================================
  // MÉTHODE getPasswordInputClass - Classes CSS pour le champ confirmPassword
  // ==========================================================================
  getPasswordInputClass(): string {
    // État 1 : Aucune confirmation saisie - Apparence neutre
    if (!this.confirmPassword) {
      return 'w-full px-4 py-3 text-gray-600 placeholder:text-gray-400 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors outline-none';
    }
    
    // État 2 : Mots de passe identiques - Apparence positive (bordure verte)
    if (this.passwordsMatch) {
      return 'w-full px-4 py-3 text-gray-600 placeholder:text-gray-400 border-2 border-green-500 rounded-lg focus:ring-2 focus:ring-green-500 transition-colors outline-none';
    }
    
    // État 3 : Mots de passe différents - Apparence négative (bordure rouge)
    return 'w-full px-4 py-3 text-gray-600 placeholder:text-gray-400 border-2 border-red-500 rounded-lg focus:ring-2 focus:ring-red-500 transition-colors outline-none';
  }

  // ==========================================================================
  // MÉTHODE onSubmit - Traite la soumission du formulaire
  // ==========================================================================
  // Cette méthode est appelée quand l'utilisateur clique sur "Mettre à jour"
  // Elle valide les données et envoie une requête HTTP PUT au serveur
  onSubmit(): void {
    // ÉTAPE 1 : Double vérification de la validité du formulaire
    // (normalement le bouton est désactivé si le formulaire est invalide,
    // mais on vérifie quand même par sécurité)
    if (!this.isFormValid()) {
      console.error('❌ Formulaire invalide');
      this.toastService.showDanger('Veuillez corriger les erreurs du formulaire.');
      return;  // On arrête l'exécution si le formulaire est invalide
    }

    // ÉTAPE 2 : Construction de l'objet Employee avec les données modifiées
    // LOGIQUE SIMPLIFIÉE : Maintenant que le backend gère correctement les mots de passe vides,
    // on peut toujours envoyer la propriété password (vide ou remplie)
    const updatedEmployee: Employee = {
      // On garde l'ID existant (obligatoire pour identifier l'employé)
      id: this.employeeId,
      
      // On récupère les valeurs des champs (trim() enlève les espaces inutiles)
      email: this.email.trim(),
      firstname: this.firstname.trim(),
      lastname: this.lastname.trim(),
      
      // LOGIQUE DU MOT DE PASSE :
      // - Si l'utilisateur a saisi un nouveau mot de passe : on l'envoie
      // - Si le champ est vide : on envoie une chaîne vide
      // Le backend (Java) a été modifié pour NE PAS mettre à jour le password
      // si la chaîne est vide ou null, conservant ainsi l'ancien mot de passe
      password: this.password,
      
      // createdAt : date fictive (le backend devrait l'ignorer)
      createdAt: new Date(),
      
      // updatedAt : date actuelle pour marquer la modification
      updatedAt: new Date()
    };

    // ÉTAPE 3 : Envoi des données au serveur via HTTP PUT
    // Le service fait un appel : PUT /api/employees/{id}
    this.employeeService.updateEmployee(updatedEmployee).subscribe({
      
      // CALLBACK "next" : Appelé si la mise à jour réussit (HTTP 200)
      next: (employee) => {
        console.log('✅ Employé mis à jour avec succès:', employee);
        
        // On affiche une notification de succès (toast vert)
        this.toastService.showSuccess(
          `Employé ${employee.firstname} ${employee.lastname} mis à jour avec succès!`
        );
        
        // On attend 1.5 secondes pour que l'utilisateur voit le message
        // puis on le redirige vers la liste des employés
        setTimeout(() => {
          this.router.navigate(['/employees']);
        }, 1500);
      },
      
      // CALLBACK "error" : Appelé si une erreur survient
      error: (error) => {
        console.error('❌ Erreur lors de la mise à jour de l\'employé:', error);
        
        // GESTION PERSONNALISÉE DES ERREURS
        // On analyse l'erreur pour afficher un message clair à l'utilisateur
        let errorMessage = '';
        
        // Cas 1 : Erreur de mot de passe (not-null constraint)
        if (error.error?.message?.includes('password') || 
            error.error?.includes('not-null property')) {
          errorMessage = '🔒 Erreur avec le mot de passe. Veuillez saisir un nouveau mot de passe ou laisser les champs vides.';
        }
        // Cas 2 : Email déjà utilisé
        else if (error.error?.message?.includes('email') || 
                 error.error?.message?.includes('duplicate')) {
          errorMessage = '📧 Cet email est déjà utilisé par un autre employé.';
        }
        // Cas 3 : Employé introuvable
        else if (error.status === 404) {
          errorMessage = '👤 Employé introuvable. Il a peut-être été supprimé.';
        }
        // Cas 4 : Problème de connexion au serveur
        else if (error.status === 0 || error.status === 500) {
          errorMessage = '🔌 Impossible de contacter le serveur. Vérifiez votre connexion.';
        }
        // Cas 5 : Autres erreurs
        else {
          // On essaie d'extraire le message du serveur
          errorMessage = error.error?.message || 
                        error.message || 
                        'Une erreur inattendue est survenue lors de la mise à jour.';
        }
        
        // On affiche une notification d'erreur personnalisée (toast rouge)
        this.toastService.showDanger(errorMessage);
      }
    });
  }

  // ==========================================================================
  // MÉTHODE cancel - Annule la modification et retourne à la liste
  // ==========================================================================
  cancel(): void {
    // Navigation vers la liste des employés sans sauvegarder les modifications
    this.router.navigate(['/employees']);
  }

  // ==========================================================================
  // MÉTHODE dismissToast - Ferme une notification
  // ==========================================================================
  // Appelée quand l'utilisateur clique sur le X d'une notification
  dismissToast(id: number): void {
    this.toastService.dismissToast(id);
  }
}
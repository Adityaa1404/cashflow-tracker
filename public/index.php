<?php

require_once __DIR__ . '/../vendor/autoload.php';

// Load environment variables
$dotenv = Dotenv\Dotenv::createImmutable(__DIR__ . '/..');
$dotenv->load();

// Initialize application
$app = \App\Core\Application::getInstance();

// Register core services
$app->singleton('db', fn() => new \App\Core\Database());
$app->singleton('router', fn() => new \App\Core\Router());
$app->singleton('view', fn() => new \App\Core\View());
$app->singleton('request', fn() => \App\Core\Request::capture());
$app->singleton('response', fn() => new \App\Core\Response());
$app->singleton('session', fn() => new \App\Core\Session(config('session')));
$app->singleton('auth', fn() => new \App\Services\AuthService($app->make('session'), $app->make('request')));
$app->singleton('hash', fn() => new \App\Services\HashService());
$app->singleton('validator', fn() => new \App\Services\Validator());
$app->singleton('str', fn() => new \App\Helpers\Str());
$app->singleton('arr', fn() => new \App\Services\ArrService());

// Register business services
$app->singleton('transaction', fn() => new \App\Services\TransactionService());
$app->singleton('category', fn() => new \App\Services\CategoryService());
$app->singleton('account', fn() => new \App\Services\AccountService());
$app->singleton('budget', fn() => new \App\Services\BudgetService());
$app->singleton('report', fn() => new \App\Services\ReportService());
$app->singleton('subscription', fn() => new \App\Services\SubscriptionService());
$app->singleton('customization', fn() => new \App\Services\CustomizationService());
$app->singleton('notification', fn() => new \App\Services\NotificationService());

// Load routes
require_once __DIR__ . '/../app/Routes/web.php';
require_once __DIR__ . '/../app/Routes/api.php';

// Handle request
$request = $app->make('request');
$router = $app->make('router');

try {
    $response = $router->dispatch($request->method(), $request->getPathInfo());

    if ($response instanceof \App\Core\Response) {
        $response->send();
    } else {
        echo $response;
    }
} catch (\App\Exceptions\RouteNotFoundException $e) {
    http_response_code(404);
    if ($request->expectsJson()) {
        echo json_encode(['error' => 'Not found', 'message' => $e->getMessage()]);
    } else {
        echo view('errors.404')->render();
    }
} catch (\App\Exceptions\MethodNotAllowedException $e) {
    http_response_code(405);
    header('Allow: ' . implode(', ', $e->getAllowedMethods()));
    if ($request->expectsJson()) {
        echo json_encode(['error' => 'Method not allowed', 'allowed' => $e->getAllowedMethods()]);
    } else {
        echo "Method not allowed";
    }
} catch (\App\Exceptions\ValidationException $e) {
    http_response_code(422);
    if ($request->expectsJson()) {
        echo json_encode(['errors' => $e->getErrors()]);
    } else {
        // Redirect back with errors
        $session = $app->make('session');
        $session->flash('errors', $e->getErrors());
        $session->flash('old', $request->except(['password', 'password_confirmation']));
        header('Location: ' . ($request->header('referer') ?? '/'));
    }
} catch (\Throwable $e) {
    http_response_code(500);
    error_log($e->getMessage() . "\n" . $e->getTraceAsString());

    if ($app->config('app.debug')) {
        echo "<h1>Server Error</h1>";
        echo "<pre>" . $e->getMessage() . "\n\n" . $e->getTraceAsString() . "</pre>";
    } else {
        if ($request->expectsJson()) {
            echo json_encode(['error' => 'Internal server error']);
        } else {
            echo view('errors.500')->render();
        }
    }
}